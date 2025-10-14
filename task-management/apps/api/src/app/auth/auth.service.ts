import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, IAuthResponse, IJwtPayload, Role } from '@task-management/data';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<IAuthResponse> {
    const user = await this.usersService.findByEmail(loginDto.email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValidPassword = await this.usersService.validatePassword(
      user,
      loginDto.password,
    );

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user has at least one active organization
    const activeOrgs = user.userOrganizations?.filter(uo => uo.isActive) || [];
    if (activeOrgs.length === 0) {
      throw new UnauthorizedException('Your access has been restricted. Please contact your administrator.');
    }

    // Get user's primary active organization (first one) for JWT compatibility
    const primaryOrgRelation = activeOrgs[0];
    const primaryRole = primaryOrgRelation?.role || Role.VIEWER;
    const primaryOrgId = primaryOrgRelation?.organizationId || '';

    const payload: IJwtPayload = {
      sub: user.id,
      email: user.email,
      role: primaryRole,
      organizationId: primaryOrgId,
    };

    const accessToken = this.jwtService.sign(payload);

    // Map only active user organizations for response
    const organizations = activeOrgs.map(uo => ({
      organizationId: uo.organizationId,
      role: uo.role,
      organization: uo.organization,
      isActive: uo.isActive,
    }));

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: primaryRole,
        organizationId: primaryOrgId,
        organization: primaryOrgRelation?.organization,
        organizations: organizations,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }
}

