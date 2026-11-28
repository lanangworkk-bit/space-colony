#include <stdio.h>
#include "json_export.h"
#include "resource.h"
#include "statistics.h"

static void writeJsonString(FILE *out, const char *str) {
    fputc('"', out);
    if (str != NULL) {
        for (int i = 0; str[i] != '\0'; i++) {
            char c = str[i];
            if (c == '"' || c == '\\') {
                fputc('\\', out);
                fputc(c, out);
            } else if (c == '\n') {
                fputs("\\n", out);
            } else if (c == '\r') {
                fputs("\\r", out);
            } else if (c == '\t') {
                fputs("\\t", out);
            } else {
                fputc(c, out);
            }
        }
    }
    fputc('"', out);
}

static const char *statusToString(enum ColonyStatus status) {
    switch (status) {
        case STATUS_STABLE:    return "STABLE";
        case STATUS_WARNING:   return "WARNING";
        case STATUS_CRITICAL:  return "CRITICAL";
        case STATUS_GAME_OVER: return "GAME_OVER";
        default:               return "UNKNOWN";
    }
}

static const char *occupationToString(enum Occupation job) {
    switch (job) {
        case ENGINEER:   return "ENGINEER";
        case SCIENTIST:  return "SCIENTIST";
        case FARMER:     return "FARMER";
        case TECHNICIAN: return "TECHNICIAN";
        case WORKER:     return "WORKER";
        default:         return "UNKNOWN";
    }
}

static const char *buildingTypeToString(enum BuildingType type) {
    switch (type) {
        case HABITAT:           return "HABITAT";
        case FARM:              return "FARM";
        case WATER_EXTRACTOR:   return "WATER_EXTRACTOR";
        case OXYGEN_GENERATOR:  return "OXYGEN_GENERATOR";
        case POWER_GENERATOR:   return "POWER_GENERATOR";
        case RESEARCH_LAB:      return "RESEARCH_LAB";
        case MEDICAL_CENTER:    return "MEDICAL_CENTER";
        case RECREATION_CENTER: return "RECREATION_CENTER";
        default:                return "UNKNOWN";
    }
}

static const char *tileTypeToString(enum TileType type) {
    switch (type) {
        case PLAIN:           return "PLAIN";
        case WATER_SOURCE:    return "WATER_SOURCE";
        case MINERAL_DEPOSIT: return "MINERAL_DEPOSIT";
        case ROCKY:           return "ROCKY";
        default:              return "UNKNOWN";
    }
}

static void writeResourcesJson(FILE *out, const struct Resources *r) {
    fprintf(out,
            "{\"food\":%d,\"water\":%d,\"oxygen\":%d,"
            "\"energy\":%d,\"material\":%d,\"researchPoints\":%d}",
            r->food, r->water, r->oxygen,
            r->energy, r->material, r->researchPoints);
}

int writeGameJson(const struct Game *game, FILE *out) {
    if (game == NULL || out == NULL) {
        return 0;
    }

    struct Resources prod = calculateProduction(game);
    struct Resources cons = calculateConsumption(game);
    struct Resources maint = calculateMaintenance(game);
    struct ColonyStats stats = collectStatistics(game);

    fprintf(out, "{\n");
    fprintf(out, "  \"day\": %d,\n", game->day);
    fprintf(out, "  \"isRunning\": %s,\n", game->isRunning ? "true" : "false");
    fprintf(out, "  \"status\": \"%s\",\n", statusToString(game->status));

    fprintf(out, "  \"resources\": ");
    writeResourcesJson(out, &game->resources);
    fprintf(out, ",\n");

    fprintf(out, "  \"dailyFlow\": {\n");
    fprintf(out, "    \"production\": ");
    writeResourcesJson(out, &prod);
    fprintf(out, ",\n    \"consumption\": ");
    writeResourcesJson(out, &cons);
    fprintf(out, ",\n    \"maintenance\": ");
    writeResourcesJson(out, &maint);
    fprintf(out, "\n  },\n");

    fprintf(out, "  \"statistics\": {"
                 "\"daysSurvived\":%d,\"alivePopulation\":%d,\"totalDeaths\":%d,"
                 "\"activeBuildings\":%d,\"totalBuildings\":%d,\"exploredTiles\":%d,"
                 "\"totalExplorations\":%d,\"unlockedTechnologies\":%d,\"score\":%d},\n",
            stats.daysSurvived, stats.alivePopulation, stats.totalDeaths,
            stats.activeBuildings, stats.totalBuildings, stats.exploredTiles,
            stats.totalExplorations, stats.unlockedTechnologies, stats.score);

    fprintf(out, "  \"colonists\": [\n");
    for (int i = 0; i < game->populationCount; i++) {
        const struct Population *c = &game->colonists[i];
        fprintf(out, "    {\"id\":%d,\"name\":", c->id);
        writeJsonString(out, c->name);
        fprintf(out, ",\"health\":%d,\"morale\":%d,\"productivity\":%d,"
                     "\"occupation\":\"%s\",\"isAlive\":%s}%s\n",
                c->health, c->morale, c->productivity,
                occupationToString(c->occupation),
                c->isAlive ? "true" : "false",
                (i + 1 < game->populationCount) ? "," : "");
    }
    fprintf(out, "  ],\n");

    fprintf(out, "  \"buildings\": [\n");
    for (int i = 0; i < game->buildingCount; i++) {
        const struct Building *b = &game->buildings[i];
        fprintf(out, "    {\"id\":%d,\"name\":", b->id);
        writeJsonString(out, b->name);
        fprintf(out, ",\"type\":\"%s\",\"x\":%d,\"y\":%d,\"level\":%d,"
                     "\"health\":%d,\"production\":%d,\"maintenance\":%d,\"isActive\":%s}%s\n",
                buildingTypeToString(b->type), b->x, b->y, b->level,
                b->health, b->production, b->maintenance,
                b->isActive ? "true" : "false",
                (i + 1 < game->buildingCount) ? "," : "");
    }
    fprintf(out, "  ],\n");

    fprintf(out, "  \"technologies\": [\n");
    for (int i = 0; i < game->technologyCount; i++) {
        const struct Technology *t = &game->technologies[i];
        fprintf(out, "    {\"id\":%d,\"name\":", t->id);
        writeJsonString(out, t->name);
        fprintf(out, ",\"cost\":%d,\"prerequisiteId\":%d,\"isUnlocked\":%s}%s\n",
                t->cost, t->prerequisiteId,
                t->isUnlocked ? "true" : "false",
                (i + 1 < game->technologyCount) ? "," : "");
    }
    fprintf(out, "  ],\n");

    fprintf(out, "  \"map\": [\n");
    for (int y = 0; y < MAP_SIZE; y++) {
        fprintf(out, "    [");
        for (int x = 0; x < MAP_SIZE; x++) {
            const struct Tile *tile = &game->map[y][x];
            fprintf(out, "{\"x\":%d,\"y\":%d,\"type\":\"%s\",\"buildingId\":%d,\"isExplored\":%s}%s",
                    x, y,
                    tileTypeToString(tile->type),
                    tile->buildingId,
                    tile->isExplored ? "true" : "false",
                    (x + 1 < MAP_SIZE) ? "," : "");
        }
        fprintf(out, "]%s\n", (y + 1 < MAP_SIZE) ? "," : "");
    }
    fprintf(out, "  ]\n");
    fprintf(out, "}\n");

    return !ferror(out);
}

int exportGameJsonFile(const struct Game *game, const char *filepath) {
    if (game == NULL || filepath == NULL || filepath[0] == '\0') {
        return 0;
    }

    FILE *file = fopen(filepath, "w");
    if (file == NULL) {
        return 0;
    }

    int ok = writeGameJson(game, file);
    if (fclose(file) != 0) {
        return 0;
    }

    return ok;
}
