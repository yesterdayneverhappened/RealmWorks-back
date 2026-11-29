import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class UpsertProgressDto {
    @ApiProperty({ minimum: 0, maximum: 100, description: 'How much of the build is done, from 0 to 100' })
    @IsInt()
    @Min(0)
    @Max(100)
    percent: number;
}
