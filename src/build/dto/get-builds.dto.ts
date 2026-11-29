import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { BuildSort } from "../enums/build-sort";

export class GetBuildsDto extends PaginationDto {
    @ApiPropertyOptional({ description: "Search in title and description" })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({ enum: BuildSort, default: BuildSort.NEWEST })
    @IsOptional()
    @IsEnum(BuildSort)
    sort?: BuildSort = BuildSort.NEWEST;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    categoryId?: string;

    @ApiPropertyOptional({
        description: "Comma-separated tag slugs. A build must include every listed tag.",
    })
    @IsOptional()
    @IsString()
    tags?: string;
}
