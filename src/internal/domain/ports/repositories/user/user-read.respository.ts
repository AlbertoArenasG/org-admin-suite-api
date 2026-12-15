import { SystemRole } from '@domain/entities';
import { User } from '@domain/entities/user.entity';

export type UserSortField =
  | 'name'
  | 'lastname'
  | 'email'
  | 'status'
  | 'system_role'
  | 'created_at';
export type SortDirection = 'asc' | 'desc';

export interface FindUsersParams {
  page: number;
  perPage: number;
  actorSystemRole: SystemRole;
  sorts: Array<{ field: UserSortField; direction: SortDirection }>;
  search: string | null;
  isInternalStaff: boolean | null;
}

export interface FindUsersResult {
  data: User[];
  total: number;
}

export interface FindUsersRelatedToCustomerParams {
  customerId: string;
  page: number;
  perPage: number;
  sorts: Array<{ field: UserSortField; direction: SortDirection }>;
  search: string | null;
  isInternalStaff: boolean | null;
}

export interface FindUnassignedUsersParams {
  page: number;
  perPage: number;
  sorts: Array<{ field: UserSortField; direction: SortDirection }>;
  search: string | null;
  isInternalStaff: boolean | null;
}

export interface IUserReadRepository {
  findByEmail(email: string): Promise<{ data: User | null }>;
  findById(userId: string): Promise<{ data: User | null }>;
  findAll(params: FindUsersParams): Promise<FindUsersResult>;
  findRelatedToCustomer(
    params: FindUsersRelatedToCustomerParams,
  ): Promise<FindUsersResult>;
  findUnassigned(params: FindUnassignedUsersParams): Promise<FindUsersResult>;
  findUnassignedActiveUsers(): Promise<{ data: User[] }>;
  findActiveRelatedToCustomerOptions(
    customerId: string,
    search: string | null,
  ): Promise<{ data: User[] }>;
  findActiveOptions(params: {
    search: string | null;
    customerId: string | null;
    isInternalStaff: boolean | null;
    page: number;
    perPage: number;
    actorSystemRole: SystemRole;
  }): Promise<FindUsersResult>;
  countByRoleId(roleId: string): Promise<number>;
}

export const IUserReadRepositoryToken = Symbol('IUserReadRepository');
