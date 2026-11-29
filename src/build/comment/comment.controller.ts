import { Body, Controller, Delete, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guard/jwt.guard';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@ApiTags('builds')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@Controller('builds')
export class CommentController {
    constructor(private readonly commentService: CommentService) {}

    @UseGuards(JwtAuthGuard)
    @Post(':id/comment')
    @ApiOperation({ summary: 'Comment on a build' })
    @ApiParam({ name: 'id', description: 'Build id' })
    commentBuild(
        @Param('id') id: string,
        @Req() req: any,
        @Body() dto: CreateCommentDto,
    ) {
        return this.commentService.createComment(id, req.user.id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id/comment')
    @ApiOperation({ summary: 'Delete your comment' })
    @ApiParam({ name: 'id', description: 'Comment id' })
    deleteComment(@Param('id') id: string, @Req() req: any) {
        return this.commentService.deleteComment(id, req.user.id);
    }
}
