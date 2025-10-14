import { Controller, Get, Post, Body, Param, UseGuards, Inject, forwardRef, Delete, BadRequestException, ConflictException } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';
import { CreateOrganizationDto, InviteUserDto, Role } from '@task-management/data';
import { JwtAuthGuard, Roles, CurrentUser, RolesGuard } from '@task-management/auth';
import { IUser } from '@task-management/data';

@Controller('organizations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrganizationsController {
  constructor(
    private readonly organizationsService: OrganizationsService,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
    private readonly emailService: EmailService,
  ) {}

  @Get()
  @Roles(Role.OWNER, Role.ADMIN, Role.VIEWER)
  async getOrganizations(@CurrentUser() user: IUser) {
    if (user.role === Role.OWNER) {
      // Owner can see all organizations in hierarchy format
      return this.organizationsService.getOrganizationHierarchy();
    } else {
      // Admin/Viewer can see hierarchies for all organizations they're assigned to
      const userWithOrgs = await this.usersService.findById(user.id);
      console.log('User with orgs:', userWithOrgs);
      
      if (!userWithOrgs || !userWithOrgs.userOrganizations) {
        console.log('No user organizations found');
        return [];
      }
      
      console.log('User organizations:', userWithOrgs.userOrganizations);
      
      // Get all unique root organizations for user's assigned organizations
      const rootOrgIds = new Set<string>();
      
      for (const userOrg of userWithOrgs.userOrganizations) {
        console.log('Processing user org:', userOrg);
        const org = await this.organizationsService.findById(userOrg.organizationId);
        if (!org) continue;
        
        // Find the top-level parent
        let rootOrgId = org.id;
        if (org.parentId) {
          let currentOrg = org;
          while (currentOrg.parentId) {
            const parentOrg = await this.organizationsService.findById(currentOrg.parentId);
            if (parentOrg) {
              currentOrg = parentOrg;
              rootOrgId = parentOrg.id;
            } else {
              break;
            }
          }
        }
        console.log('Adding root org ID:', rootOrgId);
        rootOrgIds.add(rootOrgId);
      }
      
      console.log('All root org IDs:', Array.from(rootOrgIds));
      
      // Build hierarchy for each root organization
      const allOrgs = await this.organizationsService.findAll();
      const hierarchies: any[] = [];
      
      // Get list of organization IDs the user is assigned to
      const userOrgIds = userWithOrgs.userOrganizations.map(uo => uo.organizationId);
      console.log('User assigned org IDs:', userOrgIds);
      
      for (const rootOrgId of rootOrgIds) {
        const rootOrg = allOrgs.find(o => o.id === rootOrgId);
        if (!rootOrg) continue;
        
        const buildHierarchy = (parentOrg: any): any => {
          const childOrgs = allOrgs.filter(child => child.parentId === parentOrg.id);
          
          // For non-Owner roles, filter children to only show orgs the user is assigned to
          const filteredChildren = childOrgs.filter(child => userOrgIds.includes(child.id));
          const children = filteredChildren.map(child => buildHierarchy(child));
          
          // Calculate direct user counts for each role using userOrganizations
          const directUserOrgs = parentOrg.userOrganizations || [];
          const directOwners = directUserOrgs.filter((uo: any) => uo.role === 'OWNER').length;
          const directAdmins = directUserOrgs.filter((uo: any) => uo.role === 'ADMIN').length;
          const directViewers = directUserOrgs.filter((uo: any) => uo.role === 'VIEWER').length;
          const directTotal = directUserOrgs.length;
          
          // Initialize aggregated counts with direct counts
          let totalUsers = directTotal;
          let totalOwners = directOwners;
          let totalAdmins = directAdmins;
          let totalViewers = directViewers;
          
          if (filteredChildren.length > 0) {
            // This is a parent org, aggregate users from filtered children only
            children.forEach(child => {
              totalUsers += child.userCount || 0;
              totalOwners += child.ownerCount || 0;
              totalAdmins += child.adminCount || 0;
              totalViewers += child.viewerCount || 0;
            });
          }

          return {
            id: parentOrg.id,
            name: parentOrg.name,
            parentId: parentOrg.parentId,
            userCount: totalUsers,
            ownerCount: totalOwners,
            adminCount: totalAdmins,
            viewerCount: totalViewers,
            children: children,
          };
        };
        
        hierarchies.push(buildHierarchy(rootOrg));
      }
      
      return hierarchies;
    }
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.ADMIN)
  async getOrganization(@Param('id') id: string, @CurrentUser() user: IUser) {
    return this.organizationsService.findById(id);
  }

  @Post()
  @Roles(Role.OWNER)
  async createOrganization(@Body() createOrgDto: CreateOrganizationDto, @CurrentUser() user: IUser) {
    // Check if organization with same name already exists at root level
    const existing = await this.organizationsService.findByNameAndParent(createOrgDto.name, null);
    if (existing) {
      throw new ConflictException(`Organization "${createOrgDto.name}" already exists`);
    }
    
    // Create the organization
    const newOrg = await this.organizationsService.create(createOrgDto);
    
    // Automatically assign the current owner to this new organization
    const fullUser = await this.usersService.findById(user.id);
    if (fullUser) {
      await this.usersService.create({
        email: fullUser.email,
        password: 'temp', // Password won't be used since user already exists
        name: fullUser.name,
        organizationId: newOrg.id,
        role: Role.OWNER,
      });
    }
    
    return newOrg;
  }

  @Post(':id/children')
  @Roles(Role.OWNER)
  async createChildOrganization(
    @Param('id') parentId: string,
    @Body() createOrgDto: CreateOrganizationDto,
    @CurrentUser() user: IUser,
  ) {
    // Check if child organization with same name already exists under this parent
    const existing = await this.organizationsService.findByNameAndParent(createOrgDto.name, parentId);
    if (existing) {
      throw new ConflictException(`Child organization "${createOrgDto.name}" already exists under this parent`);
    }
    return this.organizationsService.create({
      ...createOrgDto,
      parentId,
    });
  }

  @Post('invite-user')
  @Roles(Role.OWNER, Role.ADMIN)
  async inviteUser(@Body() inviteUserDto: InviteUserDto, @CurrentUser() user: IUser) {
    // Validate email format
    const isValidEmail = await this.emailService.validateEmail(inviteUserDto.email);
    if (!isValidEmail) {
      throw new BadRequestException('Invalid email format');
    }

    // Check if admin has access to the target organization
    if (user.role === Role.ADMIN) {
      // Get user's assigned organizations
      const fullUser = await this.usersService.findById(user.id);
      const assignedOrgIds = fullUser?.userOrganizations?.map(uo => uo.organizationId) || [];
      
      // Check if admin has access to the target organization
      if (!assignedOrgIds.includes(inviteUserDto.organizationId)) {
        throw new BadRequestException('You can only invite users to organizations you have access to');
      }
    }

    // Admin cannot assign Owner role
    const roleToAssign = (inviteUserDto.role as Role) || Role.VIEWER;
    if (user.role === Role.ADMIN && roleToAssign === Role.OWNER) {
      throw new BadRequestException('Admins cannot assign Owner role');
    }

    // Check if user with this email already exists in this organization
    const existingUser = await this.usersService.findByEmailAndOrganization(
      inviteUserDto.email, 
      inviteUserDto.organizationId
    );
    if (existingUser) {
      throw new ConflictException('User with this email already exists in this organization');
    }

    // Get organization details for email
    const organization = await this.organizationsService.findById(inviteUserDto.organizationId);
    if (!organization) {
      throw new BadRequestException('Organization not found');
    }

    // Create the user (or add them to this organization if they already exist)
    const newUser = await this.usersService.create({
      email: inviteUserDto.email,
      password: inviteUserDto.password,
      name: inviteUserDto.name,
      organizationId: inviteUserDto.organizationId,
      role: roleToAssign,
    });

    // Send invitation email
    const emailSent = await this.emailService.sendInvitationEmail({
      to: inviteUserDto.email,
      name: inviteUserDto.name,
      email: inviteUserDto.email,
      password: inviteUserDto.password,
      organizationName: organization.name,
      role: roleToAssign,
    });

    return {
      message: 'User invited successfully',
      emailSent,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: roleToAssign,
        organizationId: inviteUserDto.organizationId,
      },
    };
  }

  @Get(':id/users')
  @Roles(Role.OWNER, Role.ADMIN)
  async getOrganizationUsers(@Param('id') id: string, @CurrentUser() user: IUser) {
    return this.usersService.findByOrganization(id);
  }

  @Delete(':id')
  @Roles(Role.OWNER)
  async deleteOrganization(@Param('id') id: string, @CurrentUser() user: IUser) {
    // Check if organization has child organizations
    const children = await this.organizationsService.getChildOrganizations(id);
    if (children.length > 0) {
      throw new BadRequestException('Cannot delete organization with child organizations. Please delete child organizations first.');
    }

    // Delete all users in this organization first
    const users = await this.usersService.findByOrganization(id);
    for (const userToDelete of users) {
      await this.usersService.delete(userToDelete.id);
    }

    // Now delete the organization
    return this.organizationsService.delete(id);
  }
}
