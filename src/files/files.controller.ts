import {
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express/multer';
import { ApiBody, ApiConsumes, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { FilesService } from './files.service';

const fileUploadBody = {
  schema: {
    type: 'object',
    required: ['file'],
    properties: {
      file: {
        type: 'string',
        format: 'binary',
      },
    },
  },
};

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(
    private readonly filesService: FilesService,
  ) { }

  @Post('image')
  @ApiOperation({ summary: 'Upload an image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(fileUploadBody)
  @ApiOkResponse({
    description: 'JPEG, PNG, or WebP up to 12 MB. The file is stored as WebP. Returns the R2 object key.',
    schema: {
      type: 'object',
      properties: {
        key: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 12 * 1024 * 1024,
          }),

          new FileTypeValidator({
            fileType: /^(image\/jpeg|image\/png|image\/webp)$/,
          })
        ]
      })
    ) file: Express.Multer.File,
  ) {
    return this.filesService.uploadImage(file);
  }

  @Post('schematic')
  @ApiOperation({ summary: 'Upload a schematic' })
  @ApiConsumes('multipart/form-data')
  @ApiBody(fileUploadBody)
  @ApiOkResponse({
    description: '.schematic or .schem up to 20 MB. Returns the R2 object key.',
    schema: {
      type: 'object',
      properties: {
        key: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadSchematic(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 20 * 1024 * 1024,
          })
        ]
      })
    )
    file: Express.Multer.File,
  ) {
    return this.filesService.uploadSchematic(file);
  }

  @Get('url')
  @ApiOperation({ summary: 'Get a signed file URL' })
  @ApiQuery({ name: 'key', description: 'R2 object key' })
  @ApiOkResponse({
    description: 'URL is valid for 15 minutes.',
    schema: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
  })
  getFileUrl(
    @Query('key') key: string,
  ) {
    return this.filesService.getFileUrl(key);
  }
}