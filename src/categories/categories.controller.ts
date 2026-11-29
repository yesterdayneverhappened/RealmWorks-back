import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CategoryService } from "./categories.service";
import { GetCategoriesDto } from "./dto/get-categories.dto";

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService,
  ) { }

  @Get()
  @ApiOperation({ summary: 'List categories' })
  getCategories(@Query() query: GetCategoriesDto) {
    return this.categoryService.getCategories(query.page, query.limit);
  }
}
