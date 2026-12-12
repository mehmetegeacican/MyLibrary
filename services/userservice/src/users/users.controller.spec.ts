import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: jest.Mocked<UsersService>;

  beforeEach(() => {
    usersService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<UsersService>;
    controller = new UsersController(usersService);
  });

  it('creates a user', async () => {
    const userDto: CreateUserDto = { username: 'reader' };
    usersService.create.mockResolvedValue({ id: 1 } as never);

    await expect(controller.create(userDto)).resolves.toEqual({ id: 1 });
    expect(usersService.create).toHaveBeenCalledWith(userDto);
  });

  it('returns all users', async () => {
    usersService.findAll.mockResolvedValue([{ id: 1 }] as never);

    await expect(controller.findAll()).resolves.toEqual([{ id: 1 }]);
    expect(usersService.findAll).toHaveBeenCalledTimes(1);
  });

  it('converts the id to a number when finding one user', async () => {
    usersService.findOne.mockResolvedValue([{ id: 7 }] as never);

    await expect(controller.findOne('7')).resolves.toEqual([{ id: 7 }]);
    expect(usersService.findOne).toHaveBeenCalledWith(7);
  });

  it('converts the id to a number when updating a user', async () => {
    const updateDto: UpdateUserDto = { username: 'new-reader' };
    usersService.update.mockResolvedValue({ id: 7, ...updateDto } as never);

    await expect(controller.update('7', updateDto)).resolves.toEqual({
      id: 7,
      ...updateDto,
    });
    expect(usersService.update).toHaveBeenCalledWith(7, updateDto);
  });

  it('converts the id to a number when removing a user', async () => {
    usersService.remove.mockResolvedValue({ id: 7 } as never);

    await expect(controller.remove('7')).resolves.toEqual({ id: 7 });
    expect(usersService.remove).toHaveBeenCalledWith(7);
  });
});
