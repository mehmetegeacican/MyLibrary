import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: jest.Mocked<Pick<Repository<User>,
    'create' | 'save' | 'find' | 'findOne' | 'remove'>>;

  beforeEach(() => {
    userRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };
    service = new UsersService(userRepository as unknown as Repository<User>);
  });

  it('creates and saves a user from the DTO', async () => {
    const dto: CreateUserDto = { username: 'reader' };
    const entity = { id: 1, username: 'reader' } as User;
    userRepository.create.mockReturnValue(entity);
    userRepository.save.mockResolvedValue(entity);

    await expect(service.create(dto)).resolves.toBe(entity);
    expect(userRepository.create).toHaveBeenCalledWith(dto);
    expect(userRepository.save).toHaveBeenCalledWith(entity);
  });

  it('returns all users', async () => {
    const users = [{ id: 1 } as User];
    userRepository.find.mockResolvedValue(users);

    await expect(service.findAll()).resolves.toBe(users);
    expect(userRepository.find).toHaveBeenCalledTimes(1);
  });

  it('finds a user by id', async () => {
    const users = [{ id: 4 } as User];
    userRepository.find.mockResolvedValue(users);

    await expect(service.findOne(4)).resolves.toBe(users);
    expect(userRepository.find).toHaveBeenCalledWith({ where: { id: 4 } });
  });

  it('updates and saves an existing user', async () => {
    const user = { id: 4, username: 'old-name' } as User;
    const dto: UpdateUserDto = { username: 'new-name' };
    userRepository.findOne.mockResolvedValue(user);
    userRepository.save.mockResolvedValue({ ...user, ...dto });

    await expect(service.update(4, dto)).resolves.toEqual({
      id: 4,
      username: 'new-name',
    });
    expect(userRepository.findOne).toHaveBeenCalledWith({ where: { id: 4 } });
    expect(userRepository.save).toHaveBeenCalledWith(user);
  });

  it('throws when updating a missing user', async () => {
    userRepository.findOne.mockResolvedValue(null);

    await expect(service.update(4, { username: 'new-name' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(userRepository.save).not.toHaveBeenCalled();
  });

  it('removes an existing user', async () => {
    const user = { id: 4 } as User;
    userRepository.find.mockResolvedValue([user]);
    userRepository.remove.mockResolvedValue(user);

    await expect(service.remove(4)).resolves.toBe(user);
    expect(userRepository.find).toHaveBeenCalledWith({ where: { id: 4 } });
    expect(userRepository.remove).toHaveBeenCalledWith(user);
  });

  it('throws when removing a missing user', async () => {
    userRepository.find.mockResolvedValue([]);

    await expect(service.remove(4)).rejects.toBeInstanceOf(NotFoundException);
    expect(userRepository.remove).not.toHaveBeenCalled();
  });
});
