#include <stdio.h>
#include "building.h"
#include "map.h"

struct BuildingSpec {
    const char *name;
    int cost;
    int baseProduction;
    int baseMaintenance;
    int isProductionType;
};

static const struct BuildingSpec BUILDING_SPECS[] = {
    {"Habitat",           30,  0, 2, 0},
    {"Farm",              40, 15, 3, 1},
    {"Water Extractor",   40, 15, 3, 1},
    {"Oxygen Generator",  45, 15, 4, 1},
    {"Power Generator",   50, 20, 3, 1},
    {"Research Lab",      60, 10, 5, 1},
    {"Medical Center",    55,  0, 4, 0},
    {"Recreation Center", 50,  0, 3, 0}
};

static const struct BuildingSpec *getBuildingSpec(enum BuildingType type) {
    int count = (int)(sizeof(BUILDING_SPECS) / sizeof(BUILDING_SPECS[0]));
    if ((int)type < 0 || (int)type >= count) {
        return NULL;
    }
    return &BUILDING_SPECS[type];
}

static int findBuildingIndexById(const struct Game *game, int buildingId) {
    if (game == NULL || buildingId < 0) {
        return -1;
    }
    for (int i = 0; i < game->buildingCount; i++) {
        if (game->buildings[i].id == buildingId) {
            return i;
        }
    }
    return -1;
}

static int getUnlockedTechBonusForType(const struct Game *game, enum BuildingType type) {
    int bonus = 0;
    for (int i = 0; i < game->technologyCount; i++) {
        if (!game->technologies[i].isUnlocked) {
            continue;
        }
        int id = game->technologies[i].id;
        if (id == 0 && type == FARM) {
            bonus += 5;
        } else if (id == 1 && type == WATER_EXTRACTOR) {
            bonus += 5;
        } else if (id == 2 && type == POWER_GENERATOR) {
            bonus += 8;
        } else if (id == 3 && type == OXYGEN_GENERATOR) {
            bonus += 6;
        } else if (id == 4 && type == FARM) {
            bonus += 8;
        }
    }
    return bonus;
}

int getBuildingCost(enum BuildingType type) {
    const struct BuildingSpec *spec = getBuildingSpec(type);
    if (spec == NULL) {
        return -1;
    }
    return spec->cost;
}

int buildStructure(struct Game *game, enum BuildingType type, int x, int y) {
    if (game == NULL || game->buildingCount < 0 || game->buildingCount >= MAX_BUILDINGS) {
        return 0;
    }

    const struct BuildingSpec *spec = getBuildingSpec(type);
    if (spec == NULL || !canBuildAt(game, x, y, type)) {
        return 0;
    }

    if (game->resources.material < spec->cost) {
        return 0;
    }

    game->resources.material -= spec->cost;

    int idx = game->buildingCount;
    struct Building *b = &game->buildings[idx];
    b->id = idx;
    snprintf(b->name, sizeof(b->name), "%s", spec->name);
    b->type = type;
    b->x = x;
    b->y = y;
    b->level = 1;
    b->health = 100;
    b->production = spec->baseProduction;

    if (type == WATER_EXTRACTOR && game->map[y][x].type == WATER_SOURCE) {
        b->production += 5;
    }
    if (spec->isProductionType) {
        b->production += getUnlockedTechBonusForType(game, type);
    }

    b->maintenance = spec->baseMaintenance;
    b->isActive = 1;

    game->map[y][x].buildingId = idx;
    game->buildingCount++;

    return 1;
}

int upgradeBuilding(struct Game *game, int buildingId) {
    if (game == NULL) {
        return 0;
    }

    int idx = findBuildingIndexById(game, buildingId);
    if (idx == -1) {
        return 0;
    }

    struct Building *b = &game->buildings[idx];
    if (b->health <= 0) {
        return 0;
    }

    int upgradeCost = 25 * b->level;
    if (game->resources.material < upgradeCost) {
        return 0;
    }

    const struct BuildingSpec *spec = getBuildingSpec(b->type);
    if (spec == NULL) {
        return 0;
    }

    game->resources.material -= upgradeCost;
    b->level++;
    if (spec->isProductionType) {
        b->production += 8;
    }
    b->maintenance += 1;

    return 1;
}

int repairBuilding(struct Game *game, int buildingId) {
    if (game == NULL) {
        return 0;
    }

    int idx = findBuildingIndexById(game, buildingId);
    if (idx == -1) {
        return 0;
    }

    struct Building *b = &game->buildings[idx];
    if (b->health >= 100) {
        return 0;
    }

    const int repairCost = 15;
    if (game->resources.material < repairCost) {
        return 0;
    }

    game->resources.material -= repairCost;
    b->health = 100;

    return 1;
}

int toggleBuildingActive(struct Game *game, int buildingId) {
    if (game == NULL) {
        return 0;
    }

    int idx = findBuildingIndexById(game, buildingId);
    if (idx == -1) {
        return 0;
    }

    struct Building *b = &game->buildings[idx];
    if (b->isActive == 0) {
        if (b->health <= 0) {
            return 0;
        }
        b->isActive = 1;
    } else {
        b->isActive = 0;
    }

    return 1;
}

void printBuildingList(const struct Game *game) {
    if (game == NULL) {
        return;
    }

    printf("\n=== COLONY BUILDINGS (%d / %d) ===\n", game->buildingCount, MAX_BUILDINGS);
    if (game->buildingCount == 0) {
        printf("No buildings constructed yet.\n");
        return;
    }

    printf("%-3s | %-18s | %-7s | %-5s | %-6s | %-5s | %-5s | %-6s\n",
           "ID", "Name", "Coord", "Lvl", "Health", "Prod", "Maint", "Status");
    printf("----+--------------------+---------+-------+--------+-------+-------+-------\n");

    for (int i = 0; i < game->buildingCount; i++) {
        const struct Building *b = &game->buildings[i];
        char coordBuf[16];
        char healthBuf[16];
        snprintf(coordBuf, sizeof(coordBuf), "(%d,%d)", b->x, b->y);
        snprintf(healthBuf, sizeof(healthBuf), "%d%%", b->health);
        printf("%-3d | %-18s | %-7s | %-5d | %-6s | %-5d | %-5d | %-6s\n",
               b->id, b->name, coordBuf, b->level, healthBuf,
               b->production, b->maintenance,
               (b->isActive && b->health > 0) ? "ON" : "OFF");
    }
}
