import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";
import { AUTHOR_BUILD_STATUSES, BuildStatus } from "../enums/build-status";

export class CreateBuildDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    title?: string;

    @ApiPropertyOptional({ maxLength: 228 })
    @IsOptional()
    @IsString()
    @MaxLength(228)
    description?: string;

    @ApiPropertyOptional({ type: [String], description: "R2 keys of uploaded photos" })
    @IsOptional()
    @IsArray()
    photos?: string[];

    @ApiPropertyOptional({ description: "R2 key of the schematic file" })
    @IsOptional()
    @IsString()
    schematicUrl?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    categoryId?: string;

    @ApiPropertyOptional({
        type: [String],
        description: "Tag names. Missing tags are created.",
    })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];

    @ApiPropertyOptional({
        enum: AUTHOR_BUILD_STATUSES,
        default: BuildStatus.DRAFT,
        description: "Draft, published, or hidden. Blocked cannot be set by the author.",
    })
    @IsOptional()
    @IsIn(AUTHOR_BUILD_STATUSES)
    status?: BuildStatus;
}
