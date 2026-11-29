import { Controller, Delete, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guard/jwt.guard';
import { LikeService } from './like.service';

@ApiTags('builds')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@Controller('builds')
export class LikeController {
    constructor(private readonly likeService: LikeService) {}

    @UseGuards(JwtAuthGuard)
    @Post(':id/like')
    @ApiOperation({ summary: 'Like a build' })
    likeBuild(@Param('id') id: string, @Req() req: any) {
        return this.likeService.likeBuild(id, req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id/like')
    @ApiOperation({ summary: 'Remove your like' })
    cancelLike(@Param('id') id: string, @Req() req: any) {
        return this.likeService.cancelLike(id, req.user.id);
    }
}
