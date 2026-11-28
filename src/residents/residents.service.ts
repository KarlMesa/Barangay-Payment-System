import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resident } from './entities/resident.entity';
import { CreateResidentDto } from './dto/create-resident.dto';
import { UpdateResidentDto } from './dto/update-resident.dto';

@Injectable()
export class ResidentsService {
  constructor(
    @InjectRepository(Resident)
    private readonly residentsRepo: Repository<Resident>,
  ) {}

  async findAll(page = 1, limit = 10, search?: string) {
    const qb = this.residentsRepo.createQueryBuilder('resident');
    if (search) {
      qb.where(
        'resident.firstName LIKE :search OR resident.lastName LIKE :search OR resident.address LIKE :search',
        { search: `%${search}%` },
      );
    }
    qb.orderBy('resident.residentId', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Resident> {
    const resident = await this.residentsRepo.findOne({ where: { residentId: id } });
    if (!resident) {
      throw new NotFoundException(`Resident with ID ${id} not found.`);
    }
    return resident;
  }

  async create(dto: CreateResidentDto): Promise<Resident> {
    const duplicate = await this.residentsRepo.findOne({
      where: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        contactNumber: dto.contactNumber,
      },
    });
    if (duplicate) {
      throw new ConflictException('Resident with the same name and contact number already exists.');
    }
    const resident = this.residentsRepo.create({
      ...dto,
      isActive: dto.isActive ?? true,
    });
    return this.residentsRepo.save(resident);
  }

  async replace(id: number, dto: CreateResidentDto): Promise<Resident> {
    const resident = await this.findOne(id);
    resident.firstName = dto.firstName;
    resident.lastName = dto.lastName;
    resident.contactNumber = dto.contactNumber;
    resident.address = dto.address;
    resident.isActive = dto.isActive ?? true;
    return this.residentsRepo.save(resident);
  }

  async update(id: number, dto: UpdateResidentDto): Promise<Resident> {
    const resident = await this.findOne(id);
    Object.assign(resident, dto);
    return this.residentsRepo.save(resident);
  }

  async remove(id: number): Promise<{ message: string }> {
    const resident = await this.findOne(id);
    await this.residentsRepo.remove(resident);
    return { message: `Resident #${id} deleted successfully.` };
  }
}
