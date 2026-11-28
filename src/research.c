#include <stdio.h>
#include "research.h"

static int findTechnologyIndex(const struct Game *game, int techId) {
    if (game == NULL || techId < 0) {
        return -1;
    }
    for (int i = 0; i < game->technologyCount; i++) {
        if (game->technologies[i].id == techId) {
            return i;
        }
    }
    return -1;
}

static void applyTechnologyBonus(struct Game *game, int techId) {
    for (int i = 0; i < game->buildingCount; i++) {
        struct Building *b = &game->buildings[i];
        switch (techId) {
            case 0:
                if (b->type == FARM) {
                    b->production += 5;
                }
                break;
            case 1:
                if (b->type == WATER_EXTRACTOR) {
                    b->production += 5;
                }
                break;
            case 2:
                if (b->type == POWER_GENERATOR) {
                    b->production += 8;
                }
                break;
            case 3:
                if (b->type == OXYGEN_GENERATOR) {
                    b->production += 6;
                }
                break;
            case 4:
                if (b->type == FARM) {
                    b->production += 8;
                }
                break;
            case 5:
                b->health += 30;
                if (b->health > 100) {
                    b->health = 100;
                }
                break;
            default:
                break;
        }
    }
}

void initTechnologies(struct Game *game) {
    if (game == NULL) {
        return;
    }

    struct TechTemplate {
        int id;
        const char *name;
        int cost;
        int prerequisiteId;
    };

    const struct TechTemplate templates[] = {
        {0, "Hydroponics I",       25, -1},
        {1, "Deep Ice Drill",      30, -1},
        {2, "Solar Array Upgrade", 30, -1},
        {3, "Atmospheric Filter",  35,  1},
        {4, "Hydroponics II",      45,  0},
        {5, "Structural Alloy",    40,  2}
    };

    int count = (int)(sizeof(templates) / sizeof(templates[0]));
    if (count > MAX_TECHNOLOGIES) {
        count = MAX_TECHNOLOGIES;
    }

    for (int i = 0; i < count; i++) {
        game->technologies[i].id = templates[i].id;
        snprintf(game->technologies[i].name, sizeof(game->technologies[i].name),
                 "%s", templates[i].name);
        game->technologies[i].cost = templates[i].cost;
        game->technologies[i].prerequisiteId = templates[i].prerequisiteId;
        game->technologies[i].isUnlocked = 0;
    }

    game->technologyCount = count;
}

int unlockTechnology(struct Game *game, int techId) {
    if (game == NULL) {
        return 0;
    }

    int idx = findTechnologyIndex(game, techId);
    if (idx == -1) {
        return 0;
    }

    struct Technology *tech = &game->technologies[idx];
    if (tech->isUnlocked) {
        return 0;
    }

    if (tech->prerequisiteId != -1) {
        int prereqIdx = findTechnologyIndex(game, tech->prerequisiteId);
        if (prereqIdx == -1 || !game->technologies[prereqIdx].isUnlocked) {
            return 0;
        }
    }

    if (game->resources.researchPoints < tech->cost) {
        return 0;
    }

    game->resources.researchPoints -= tech->cost;
    tech->isUnlocked = 1;
    applyTechnologyBonus(game, tech->id);

    return 1;
}

void printResearchTree(const struct Game *game) {
    if (game == NULL) {
        return;
    }

    printf("\n=== NOVA-7 RESEARCH TREE (RP: %d) ===\n", game->resources.researchPoints);
    if (game->technologyCount == 0) {
        printf("No technologies initialized.\n");
        return;
    }

    printf("%-3s | %-22s | %-6s | %-22s | %-11s\n",
           "ID", "Technology", "Cost", "Prerequisite", "Status");
    printf("----+------------------------+--------+------------------------+------------\n");

    for (int i = 0; i < game->technologyCount; i++) {
        const struct Technology *tech = &game->technologies[i];
        const char *prereqName = "None";
        const char *statusText = "[LOCKED]";

        int prereqMet = 1;
        if (tech->prerequisiteId != -1) {
            int prereqIdx = findTechnologyIndex(game, tech->prerequisiteId);
            if (prereqIdx != -1) {
                prereqName = game->technologies[prereqIdx].name;
                prereqMet = game->technologies[prereqIdx].isUnlocked;
            } else {
                prereqName = "Unknown";
                prereqMet = 0;
            }
        }

        if (tech->isUnlocked) {
            statusText = "[UNLOCKED]";
        } else if (prereqMet) {
            statusText = "[AVAILABLE]";
        }

        char costBuf[16];
        snprintf(costBuf, sizeof(costBuf), "%d RP", tech->cost);
        printf("%-3d | %-22s | %-6s | %-22s | %-11s\n",
               tech->id, tech->name, costBuf, prereqName, statusText);
    }
}
