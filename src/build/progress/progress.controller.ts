import { Body, Controller, Get, Param, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guard/jwt.guard';
import { GetProgressDto } from './dto/get-progress.dto';
import { UpsertProgressDto } from './dto/upsert-progress.dto';
import { ProgressService } from './progress.service';

@ApiTags('builds')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@Controller('builds')
export class ProgressController {
    constructor(private readonly progressService: ProgressService) {}

    @UseGuards(JwtAuthGuard)
    @Get('progress')
    @ApiOperation({ summary: 'List your progress on builds' })
    list(
        @Query() query: GetProgressDto,
        @Req() req: any,
    ) {
        return this.progressService.list(
            req.user.id,
            query.page,
            query.limit,
            query.status,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id/progress')
    @ApiOperation({ summary: 'Save your progress on a published build' })
    @ApiParam({ name: 'id', description: 'Build id' })
    save(
        @Param('id') id: string,
        @Req() req: any,
        @Body() dto: UpsertProgressDto,
    ) {
        return this.progressService.save(id, req.user.id, dto.percent);
    }
}
