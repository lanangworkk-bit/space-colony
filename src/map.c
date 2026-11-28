#include <stdio.h>
#include "map.h"

static char getBuildingSymbol(enum BuildingType type) {
    switch (type) {
        case HABITAT:           return 'H';
        case FARM:              return 'F';
        case WATER_EXTRACTOR:   return 'W';
        case OXYGEN_GENERATOR:  return 'O';
        case POWER_GENERATOR:   return 'P';
        case RESEARCH_LAB:      return 'R';
        case MEDICAL_CENTER:    return 'M';
        case RECREATION_CENTER: return 'C';
        default:                return 'B';
    }
}

static char getTerrainSymbol(enum TileType type) {
    switch (type) {
        case PLAIN:           return '.';
        case WATER_SOURCE:    return '~';
        case MINERAL_DEPOSIT: return '*';
        case ROCKY:           return '^';
        default:              return ' ';
    }
}

static int findBuildingIndex(const struct Game *game, int buildingId) {
    if (buildingId >= 0 && buildingId < game->buildingCount &&
        game->buildings[buildingId].id == buildingId) {
        return buildingId;
    }
    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].id == buildingId) {
            return i;
        }
    }
    return -1;
}

int isValidCoord(int x, int y) {
    return (x >= 0 && x < MAP_SIZE && y >= 0 && y < MAP_SIZE) ? 1 : 0;
}

int canBuildAt(const struct Game *game, int x, int y, enum BuildingType type) {
    if (game == NULL || !isValidCoord(x, y)) {
        return 0;
    }

    if ((int)type < (int)HABITAT || (int)type > (int)RECREATION_CENTER) {
        return 0;
    }

    const struct Tile *tile = &game->map[y][x];
    if (tile->isExplored != 1 || tile->buildingId != -1 || tile->type == ROCKY) {
        return 0;
    }

    return 1;
}

void printColonyMap(const struct Game *game) {
    if (game == NULL) {
        return;
    }

    printf("\n=== NOVA-7 COLONY MAP (%dx%d) ===\n", MAP_SIZE, MAP_SIZE);
    printf("    ");
    for (int x = 0; x < MAP_SIZE; x++) {
        printf(" %d", x);
    }
    printf("\n   +");
    for (int x = 0; x < MAP_SIZE; x++) {
        printf("--");
    }
    printf("-\n");

    for (int y = 0; y < MAP_SIZE; y++) {
        printf("%2d |", y);
        for (int x = 0; x < MAP_SIZE; x++) {
            const struct Tile *tile = &game->map[y][x];
            char symbol = '?';

            if (tile->isExplored == 1) {
                if (tile->buildingId != -1) {
                    int idx = findBuildingIndex(game, tile->buildingId);
                    symbol = (idx != -1) ? getBuildingSymbol(game->buildings[idx].type) : 'B';
                } else {
                    symbol = getTerrainSymbol(tile->type);
                }
            }
            printf(" %c", symbol);
        }
        printf(" |\n");
    }

    printf("   +");
    for (int x = 0; x < MAP_SIZE; x++) {
        printf("--");
    }
    printf("-\n");
    printf("Terrain  : ? Unexplored | . Plain | ~ Water | * Mineral | ^ Rocky\n");
    printf("Buildings: H Habitat | F Farm | W Water | O Oxygen | P Power | R Research | M Medical | C Recreation\n");
}
