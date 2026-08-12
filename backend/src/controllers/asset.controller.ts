import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Put,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { AssetService } from '../services/asset.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { Asset } from '@prisma/client';
import { AssetResponsibility } from '../entities/asset-responsibility.entity';

@UseGuards(JwtAuthGuard)
@Controller('assets')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Get()
  findAll(@Query() filters: any) {
    return this.assetService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assetService.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.assetService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.assetService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.assetService.remove(id);
  }

  @Delete('spec-detail/:id')
  deleteSpecDetail(@Param('id') id: string) {
    return this.assetService.deleteSpecDetail(id);
  }

  @Get(':id/lifecycle')
  getLifecycle(@Param('id') id: string) {
    return this.assetService.getLifecycle(id);
  }

  @Get(':id/maintenance')
  getMaintenance(@Param('id') id: string) {
    return this.assetService.getMaintenance(id);
  }

  @Get(':id/mutations')
  getMutations(@Param('id') id: string) {
    return this.assetService.getMutations(id);
  }

  @Get(':id/responsibilities')
  getResponsibilities(@Param('id') id: string) {
    return this.assetService.getResponsibilities(id);
  }

   @Post(':assetId/responsibilities')
  createResponsibility(
    @Param('assetId') assetId: string,
    @Body() body: Partial<AssetResponsibility> & { unirKerjaId: string },
  ) {
    return this.assetService.createResponsibility(assetId, body);
  }

    @Put('responsibilities/:id')
  updateResponsibility(
    @Param('id') id: string,
    @Body() body: Partial<AssetResponsibility> & { unirKerjaId: string },
  ) {
    return this.assetService.updateResponsibility(id, body);
  }

  @Get(':id/documents')
  getDocuments(@Param('id') id: string) {
    return this.assetService.getDocuments(id);
  }

  @Get(':id/placement')
  getPlacement(@Param('id') id: string) {
    return this.assetService.getPlacement(id);
  }

  @Post(':id/placement')
  createPlacement(@Param('id') id: string, @Body() body: any) {
    return this.assetService.createPlacement(id, body);
  }

  @Patch(':id/placement/:placementId')
  updatePlacement(
    @Param('id') id: string,
    @Param('placementId') placementId: string,
    @Body() body: any,
  ) {
    return this.assetService.updatePlacement(id, placementId, body);
  }

  @Delete(':id/placement/:placementId')
  deletePlacement(
    @Param('id') id: string,
    @Param('placementId') placementId: string,
  ) {
    return this.assetService.deletePlacement(id, placementId);
  }

  @Get(':id/placement-history')
  getPlacementHistory(@Param('id') id: string) {
    return this.assetService.getPlacementHistory(id);
  }

  @Post(':id/move')
  moveAsset(@Param('id') id: string, @Body() body: any) {
    return this.assetService.moveAsset(id, body);
  }
  
}
