
import {
    Injectable,
    NotFoundException,
    BadGatewayException,
  } from '@nestjs/common';
  
  import { PrismaService } from '../prisma/prisma.service';
  import { Prisma } from '../generated/prisma/client';
  
  import { PersonaGeneratorService } from
    '../persona/persona-generator.service';
  
  import type { CreateArtistInput } from
    './schemas/create-artist.schema';
  
  import type { InitialPersona } from
    '../persona/schemas/initial-persona.schema';
  
  @Injectable()
  export class ArtistsService {
    constructor(
      private readonly prisma: PrismaService,
      private readonly personaGenerator: PersonaGeneratorService,
    ) {}
  
    async create(input: CreateArtistInput) {
      // 1. 생성자 존재 여부 확인
      const creator = await this.prisma.user.findUnique({
        where: {
          id: input.creatorId,
        },
        select: {
          id: true,
        },
      });
  
      if (!creator) {
        throw new NotFoundException(
          'Creator not found',
        );
      }
  
      // 2. DB 트랜잭션 외부에서 AI 추론
      let initialPersona: InitialPersona;
  
      try {
        initialPersona =
          await this.personaGenerator.generate({
            nickname: input.nickname,
            age: input.age,
            gender: input.gender,
            background: input.background,
            personality: input.personality,
          });
      } catch {
        throw new BadGatewayException(
          'Failed to generate initial persona',
        );
      }
  
      // 3. 아티스트 생성 시점 계산
      const worldTime = new Date();
  
      const birthDate = this.calculateBirthDate(
        input.age,
        worldTime,
      );
  
      // 4. 검증된 데이터를 원자적으로 저장
      try {
        return await this.prisma.artist.create({
          data: {
            creator: {
              connect: {
                id: input.creatorId,
              },
            },
  
            nickname: input.nickname,
            gender: input.gender,
            birthDate,
            background: input.background,
  
            personas: {
              create: {
                version: 1,
                personality: input.personality,
                values: initialPersona.values,
                beliefs: initialPersona.beliefs,
                reason: 'AI-generated initial persona',
                effectiveAt: worldTime,
              },
            },
  
            goals: {
              create: {
                title: initialPersona.initialGoal.title,
                reason: initialPersona.initialGoal.reason,
                status: 'ACTIVE',
                startedAt: worldTime,
              },
            },
          },
  
          include: {
            personas: true,
            goals: true,
          },
        });
      } catch (error) {
        if (
          error instanceof
            Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2025'
        ) {
          throw new NotFoundException(
            'Creator not found',
          );
        }
  
        throw error;
      }
    }
  
    private calculateBirthDate(
      age: number,
      worldTime: Date,
    ): Date {
      const date = new Date(worldTime);
      const originalMonth = date.getUTCMonth();
  
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCFullYear(
        date.getUTCFullYear() - age,
      );
  
      if (date.getUTCMonth() !== originalMonth) {
        date.setUTCDate(0);
      }
  
      return date;
    }
  }
  