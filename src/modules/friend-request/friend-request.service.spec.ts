import { FriendRequestService } from './friend-request.service';

describe('FriendRequestService', () => {
  let service: FriendRequestService;

  beforeEach(() => {
    service = new FriendRequestService({} as never);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
