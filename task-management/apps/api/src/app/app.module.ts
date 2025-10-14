import { Module, ValidationPipe, BadRequestException } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { UsersModule } from './users/users.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { AuditModule } from './audit/audit.module';
import { EmailModule } from './email/email.module';
import { User } from './users/entities/user.entity';
import { UserOrganization } from './users/entities/user-organization.entity';
import { Organization } from './organizations/entities/organization.entity';
import { Task } from './tasks/entities/task.entity';
import { AuditLog } from './audit/entities/audit-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/api/.env',
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'apps/api/src/database.sqlite',
      entities: [User, UserOrganization, Organization, Task, AuditLog],
      synchronize: true, // Set to false in production
      logging: false,
    }),
    AuthModule,
    UsersModule,
    OrganizationsModule,
    TasksModule,
    AuditModule,
    EmailModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errors) => {
          const result = errors.map((error) => ({
            property: error.property,
            value: error.value,
            constraints: error.constraints,
          }));
          console.log('Validation errors:', JSON.stringify(result, null, 2));
          return new BadRequestException(result);
        },
      }),
    },
  ],
})
export class AppModule {}

