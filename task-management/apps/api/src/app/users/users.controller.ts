import { Controller, Delete, Param, UseGuards, Patch, Body, BadRequestException, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard, Roles, RolesGuard, CurrentUser } from '@task-management/auth';
import { Role, IUser } from '@task-management/data';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Delete(':id')
  @Roles(Role.OWNER, Role.ADMIN)
  async deleteUser(@Param('id') id: string, @CurrentUser() currentUser: IUser) {
    // Users cannot delete themselves
    if (currentUser.id === id) {
      throw new ForbiddenException('You cannot delete yourself');
    }

    // Check if the target user being deleted is an owner and current user is admin
    const targetUser = await this.usersService.findById(id);
    if (!targetUser) {
      throw new BadRequestException('User not found');
    }

    // Check if any of the target user's roles is OWNER and current user is ADMIN
    const hasOwnerRole = targetUser.userOrganizations?.some(uo => uo.role === Role.OWNER);
    if (currentUser.role === Role.ADMIN && hasOwnerRole) {
      throw new ForbiddenException('Admins cannot delete users with Owner role');
    }

    await this.usersService.delete(id);
    return { message: 'User deleted successfully' };
  }

  @Patch(':userId/organizations/:organizationId/toggle-access')
  @Roles(Role.OWNER, Role.ADMIN)
  async toggleUserAccess(
    @Param('userId') userId: string,
    @Param('organizationId') organizationId: string,
    @CurrentUser() currentUser: IUser
  ) {
    // Users cannot restrict themselves
    if (currentUser.id === userId) {
      throw new ForbiddenException('You cannot restrict yourself');
    }

    // Check if the target user's role in this organization is OWNER and current user is ADMIN
    const userOrg = await this.usersService.getUserOrganization(userId, organizationId);
    if (!userOrg) {
      throw new BadRequestException('User organization relationship not found');
    }

    if (currentUser.role === Role.ADMIN && userOrg.role === Role.OWNER) {
      throw new ForbiddenException('Admins cannot modify users with Owner role');
    }

    await this.usersService.toggleUserAccess(userId, organizationId);
    const updatedUserOrg = await this.usersService.getUserOrganization(userId, organizationId);
    return { 
      message: updatedUserOrg?.isActive ? 'User access restored' : 'User access restricted',
      isActive: updatedUserOrg?.isActive
    };
  }
}

