export {
  groupService,
  type CreateGroupInput,
} from '@/services/localStore';

export interface UpdateGroupInput {
  id: string;
  name?: string;
  description?: string;
}
