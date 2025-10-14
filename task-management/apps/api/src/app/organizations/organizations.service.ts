import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private organizationsRepository: Repository<Organization>,
  ) {}

  async create(data: {
    name: string;
    parentId?: string | null;
  }): Promise<Organization> {
    const org = this.organizationsRepository.create(data);
    return this.organizationsRepository.save(org);
  }

  async findByNameAndParent(name: string, parentId: string | null): Promise<Organization | null> {
    // Get all organizations with the same parent
    const siblings = await this.organizationsRepository.find({
      where: parentId ? { parentId } : { parentId: null as any }
    });
    
    // Check for case-insensitive match
    const lowerName = name.toLowerCase();
    return siblings.find(org => org.name.toLowerCase() === lowerName) || null;
  }

  async findById(id: string): Promise<Organization | null> {
    return this.organizationsRepository.findOne({
      where: { id },
      relations: ['parent', 'children', 'userOrganizations', 'userOrganizations.user'],
    });
  }

  async getChildOrganizations(organizationId: string): Promise<string[]> {
    const org = await this.findById(organizationId);
    if (!org) return [];

    const childIds: string[] = [];
    
    const collectChildren = async (parentId: string) => {
      const children = await this.organizationsRepository.find({
        where: { parentId },
      });
      
      for (const child of children) {
        childIds.push(child.id);
        await collectChildren(child.id);
      }
    };

    await collectChildren(organizationId);
    return childIds;
  }

  async findAll(): Promise<Organization[]> {
    return this.organizationsRepository.find({
      relations: ['parent', 'children', 'userOrganizations', 'userOrganizations.user'],
    });
  }

  async getOrganizationHierarchy(): Promise<any[]> {
    const organizations = await this.findAll();
    console.log('All organizations:', organizations.map(org => ({ id: org.id, name: org.name, parentId: org.parentId })));
    
    // Find root organizations (no parent)
    const rootOrgs = organizations.filter(org => !org.parentId);
    console.log('Root organizations:', rootOrgs.map(org => ({ id: org.id, name: org.name })));

    const buildHierarchy = (org: Organization): any => {
      const childOrgs = organizations.filter(child => child.parentId === org.id);
      const children = childOrgs.map(child => buildHierarchy(child));
      
      // Calculate direct user counts for each role using userOrganizations
      const directUserOrgs = org.userOrganizations || [];
      const directOwners = directUserOrgs.filter((uo: any) => uo.role === 'OWNER').length;
      const directAdmins = directUserOrgs.filter((uo: any) => uo.role === 'ADMIN').length;
      const directViewers = directUserOrgs.filter((uo: any) => uo.role === 'VIEWER').length;
      const directTotal = directUserOrgs.length;
      
      console.log(`Org ${org.name}: direct users = ${directTotal} (${directOwners} owners, ${directAdmins} admins, ${directViewers} viewers)`);
      
      // Initialize aggregated counts with direct counts
      let totalUsers = directTotal;
      let totalOwners = directOwners;
      let totalAdmins = directAdmins;
      let totalViewers = directViewers;
      
      if (childOrgs.length > 0) {
        // This is a parent org, aggregate users from all children
        children.forEach(child => {
          totalUsers += child.userCount || 0;
          totalOwners += child.ownerCount || 0;
          totalAdmins += child.adminCount || 0;
          totalViewers += child.viewerCount || 0;
        });
        
        console.log(`Org ${org.name}: aggregated totals = ${totalUsers} total (${totalOwners} owners, ${totalAdmins} admins, ${totalViewers} viewers)`);
      }

      return {
        id: org.id,
        name: org.name,
        parentId: org.parentId,
        userCount: totalUsers,
        ownerCount: totalOwners,
        adminCount: totalAdmins,
        viewerCount: totalViewers,
        children: children,
      };
    };

    const result = rootOrgs.map(org => buildHierarchy(org));
    console.log('Final hierarchy result:', JSON.stringify(result, null, 2));
    return result;
  }

  async delete(id: string): Promise<void> {
    await this.organizationsRepository.delete(id);
  }
}

