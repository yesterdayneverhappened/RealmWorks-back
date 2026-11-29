import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { BuildStatus } from "../enums/build-status";

export class GetMyBuildsDto extends PaginationDto {
    @ApiPropertyOptional({ enum: BuildStatus })
    @IsOptional()
    @IsEnum(BuildStatus)
    status?: BuildStatus;
}
