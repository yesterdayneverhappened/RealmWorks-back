import { Module } from '@nestjs/common';
import { PrismaModule } from 'prisma/prisma.module';
import { BuildService } from './build.service';
import { BuildsController } from './build.controller';
import { LikeService } from './like/like.service';
import { LikeController } from './like/like.controller';
import { CommentService } from './comment/comment.service';
import { CommentController } from './comment/comment.controller';
import { FilesModule } from 'src/files/files.module';
import { ProgressController } from './progress/progress.controller';
import { ProgressService } from './progress/progress.service';

@Module({
    imports: [PrismaModule, FilesModule],
    controllers: [ProgressController, BuildsController, LikeController, CommentController],
    providers: [BuildService, LikeService, CommentService, ProgressService],
})
export class BuildModule { }
