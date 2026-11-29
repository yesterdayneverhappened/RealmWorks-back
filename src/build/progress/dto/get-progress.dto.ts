import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { BuildProgressStatus } from '../../enums/build-progress-status';

export class GetProgressDto extends PaginationDto {
    @ApiPropertyOptional({ enum: BuildProgressStatus })
    @IsOptional()
    @IsEnum(BuildProgressStatus)
    status?: BuildProgressStatus;
}
