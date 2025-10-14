import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserOrganization } from './entities/user-organization.entity';
import * as bcrypt from 'bcrypt';
import { Role } from '@task-management/data';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UserOrganization)
    private userOrganizationsRepository: Repository<UserOrganization>,
  ) {}

  async create(data: {
    email: string;
    password: string;
    name: string;
    organizationId: string;
    role?: Role;
  }): Promise<User> {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    // Check if user already exists
    let user = await this.findByEmail(data.email);
    
    if (!user) {
      // Create new user
      user = this.usersRepository.create({
        email: data.email,
        name: data.name,
        password: hashedPassword,
      });
      user = await this.usersRepository.save(user);
    }
    
    // Create user-organization relationship
    const userOrg = this.userOrganizationsRepository.create({
      userId: user.id,
      organizationId: data.organizationId,
      role: data.role || Role.VIEWER,
    });
    await this.userOrganizationsRepository.save(userOrg);
    
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['userOrganizations', 'userOrganizations.organization', 'userOrganizations.organization.parent'],
    });
  }

  async findByEmailAndOrganization(email: string, organizationId: string): Promise<UserOrganization | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;
    
    return this.userOrganizationsRepository.findOne({
      where: { 
        userId: user.id,
        organizationId
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['userOrganizations', 'userOrganizations.organization', 'userOrganizations.organization.parent'],
    });
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async findByOrganization(organizationId: string): Promise<any[]> {
    console.log('Finding users for organization:', organizationId);
    const userOrgs = await this.userOrganizationsRepository.find({
      where: { organizationId },
      relations: ['user'],
    });
    
    const users = userOrgs.map(uo => ({
      id: uo.user.id,
      email: uo.user.email,
      name: uo.user.name,
      role: uo.role,
      organizationId: uo.organizationId,
      isActive: uo.isActive,
    }));
    
    console.log('Found users for org', organizationId, ':', users);
    return users;
  }

  async delete(id: string): Promise<void> {
    // Delete all user-organization relationships
    await this.userOrganizationsRepository.delete({ userId: id });
    // Delete the user
    await this.usersRepository.delete(id);
  }

  async toggleUserAccess(userId: string, organizationId: string): Promise<void> {
    const userOrg = await this.userOrganizationsRepository.findOne({
      where: { userId, organizationId }
    });
    
    if (userOrg) {
      userOrg.isActive = !userOrg.isActive;
      await this.userOrganizationsRepository.save(userOrg);
    }
  }

  async getUserOrganization(userId: string, organizationId: string): Promise<UserOrganization | null> {
    return this.userOrganizationsRepository.findOne({
      where: { userId, organizationId }
    });
  }
}

