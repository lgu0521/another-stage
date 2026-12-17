import {
    BadRequestException,
    Body,
    Controller,
    Post,
  } from '@nestjs/common';
  
  import { ArtistsService } from './artists.service';
  import { CreateArtistSchema } from './schemas/create-artist.schema';
  
  @Controller('artists')
  export class ArtistsController {
    constructor(
      private readonly artistsService: ArtistsService,
    ) {}
  
    @Post()
    async create(@Body() body: unknown) {
      const result = CreateArtistSchema.safeParse(body);
  
      if (!result.success) {
        throw new BadRequestException({
          message: 'Invalid artist data',
          errors: result.error.issues,
        });
      }
  
      return this.artistsService.create(result.data);
    }
  }