import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { BuildService } from './build.service';
import { JwtAuthGuard } from 'src/auth/guard/jwt.guard';
import { CreateBuildDto } from './dto/create-build.dto';
import { GetBuildsDto } from './dto/get-builds.dto';
import { GetMyBuildsDto } from './dto/get-my-builds.dto';
import { OptionalJwtGuard } from './guard/optional-jwt.guard';
import { UpdateBuildDto } from './dto/update-build.dto';

@ApiTags('builds')
@Controller('builds')
export class BuildsController {
    constructor(private readonly buildService: BuildService) { }

    @UseGuards(OptionalJwtGuard)
    @Get()
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'List builds',
        description: 'Only published builds. Bearer token is optional. When it is sent, each build includes whether the current user liked it and their progress.',
    })
    getAllBuilds(
        @Query() query: GetBuildsDto,
        @Req() req: any
    ) {
        return this.buildService.getBuilds(
            query.page,
            query.limit,
            query.search,
            req.user?.id,
            query.sort,
            query.categoryId,
            query.tags
        );
    }

    @UseGuards(JwtAuthGuard)
    @Get('mine')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'List your builds, including drafts, hidden, and blocked' })
    @ApiUnauthorizedResponse()
    getMyBuilds(
        @Query() query: GetMyBuildsDto,
        @Req() req: any,
    ) {
        return this.buildService.getMyBuilds(
            req.user.id,
            query.page,
            query.limit,
            query.status,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Post()
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Create a build',
        description: 'Saved as a draft when status is omitted. Publishing requires a title, description, schematic, and category.',
    })
    @ApiUnauthorizedResponse()
    createBuild(@Body() build: CreateBuildDto, @Req() req: any) {
        return this.buildService.createBuild(build, req.user.id);
    }

    @UseGuards(OptionalJwtGuard)
    @Get(':id')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Get a build',
        description: 'Published builds are public. Drafts, hidden, and blocked builds are visible only to the author. Bearer token is optional and fills in whether the current user liked the build and their progress.',
    })
    getBuild(
        @Param('id') id: string,
        @Req() req: any
    ) {
        return this.buildService.getBuild(id, req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update your build' })
    @ApiUnauthorizedResponse()
    editBuild(
        @Param('id') id: string,
        @Body() build: UpdateBuildDto,
        @Req() req: any,
    ) {
        return this.buildService.editBuild(id, req.user.id, build);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Delete your build' })
    @ApiUnauthorizedResponse()
    deleteBuild(@Param('id') id: string, @Req() req: any) {
        return this.buildService.deleteBuild(id, req.user.id);
    }
}
