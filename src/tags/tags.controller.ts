import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { TagService } from "./tags.service";
import { GetTagsDto } from "./dto/get-tags.dto";

@ApiTags('tags')
@Controller('tags')
export class TagController {
  constructor(
    private readonly tagService: TagService,
  ) { }

  @Get()
  @ApiOperation({ summary: 'List tags' })
  getTags(@Query() query: GetTagsDto) {
    return this.tagService.getTags(query.page, query.limit);
  }
}