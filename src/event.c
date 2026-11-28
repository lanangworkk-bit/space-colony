#include <stdio.h>
#include <stdlib.h>
#include "event.h"

struct EventResult applyEvent(struct Game *game, enum EventType type) {
    struct EventResult result = {0};
    result.type = EVENT_NONE;
    snprintf(result.title, sizeof(result.title), "Quiet Sol");
    snprintf(result.description, sizeof(result.description),
             "No major surface anomalies detected on NOVA-7 today.");

    if (game == NULL) {
        return result;
    }

    switch (type) {
        case EVENT_SOLAR_STORM:
            result.type = EVENT_SOLAR_STORM;
            game->resources.energy -= 30;
            if (game->resources.energy < 0) {
                game->resources.energy = 0;
            }
            snprintf(result.title, sizeof(result.title), "Solar Storm");
            snprintf(result.description, sizeof(result.description),
                     "Electromagnetic surge drained colony batteries (-30 Energy).");
            break;

        case EVENT_METEOR_SHOWER:
            result.type = EVENT_METEOR_SHOWER;
            snprintf(result.title, sizeof(result.title), "Meteor Shower");
            if (game->buildingCount > 0) {
                for (int i = 0; i < game->buildingCount; i++) {
                    game->buildings[i].health -= 20;
                    if (game->buildings[i].health <= 0) {
                        game->buildings[i].health = 0;
                        game->buildings[i].isActive = 0;
                    }
                }
                snprintf(result.description, sizeof(result.description),
                         "Meteors struck the colony! All buildings took 20 damage.");
            } else {
                game->resources.material -= 20;
                if (game->resources.material < 0) {
                    game->resources.material = 0;
                }
                snprintf(result.description, sizeof(result.description),
                         "Meteors hit surface supply crates (-20 Material).");
            }
            break;

        case EVENT_EQUIPMENT_FAILURE:
            result.type = EVENT_EQUIPMENT_FAILURE;
            snprintf(result.title, sizeof(result.title), "Equipment Failure");
            if (game->buildingCount > 0) {
                int idx = rand() % game->buildingCount;
                game->buildings[idx].health -= 25;
                if (game->buildings[idx].health < 0) {
                    game->buildings[idx].health = 0;
                }
                game->buildings[idx].isActive = 0;
                snprintf(result.description, sizeof(result.description),
                         "Malfunction in %.40s (-25 Health, set offline).",
                         game->buildings[idx].name);
            } else {
                game->resources.energy -= 15;
                if (game->resources.energy < 0) {
                    game->resources.energy = 0;
                }
                snprintf(result.description, sizeof(result.description),
                         "Lander power relay short-circuited (-15 Energy).");
            }
            break;

        case EVENT_DISEASE_OUTBREAK: {
            result.type = EVENT_DISEASE_OUTBREAK;
            int aliveLeft = 0;
            for (int i = 0; i < game->populationCount; i++) {
                if (!game->colonists[i].isAlive) {
                    continue;
                }
                game->colonists[i].health -= 15;
                game->colonists[i].morale -= 10;
                if (game->colonists[i].morale < 0) {
                    game->colonists[i].morale = 0;
                }
                if (game->colonists[i].health <= 0) {
                    game->colonists[i].health = 0;
                    game->colonists[i].morale = 0;
                    game->colonists[i].productivity = 0;
                    game->colonists[i].isAlive = 0;
                    game->totalDeaths++;
                } else {
                    aliveLeft++;
                }
            }
            if (aliveLeft == 0 && game->populationCount > 0) {
                game->status = STATUS_GAME_OVER;
                game->isRunning = 0;
            }
            snprintf(result.title, sizeof(result.title), "Disease Outbreak");
            snprintf(result.description, sizeof(result.description),
                     "NOVA-7 spore fever spread (-15 Health, -10 Morale to colonists).");
            break;
        }

        case EVENT_RESOURCE_DISCOVERY:
            result.type = EVENT_RESOURCE_DISCOVERY;
            game->resources.material += 35;
            game->resources.researchPoints += 15;
            snprintf(result.title, sizeof(result.title), "Resource Discovery");
            snprintf(result.description, sizeof(result.description),
                     "Surface scouts found mineral veins (+35 Material, +15 Research).");
            break;

        case EVENT_SUPPLY_DISCOVERY:
            result.type = EVENT_SUPPLY_DISCOVERY;
            game->resources.food += 30;
            game->resources.water += 30;
            game->resources.oxygen += 25;
            snprintf(result.title, sizeof(result.title), "Supply Discovery");
            snprintf(result.description, sizeof(result.description),
                     "Recovered an intact pioneer pod (+30 Food, +30 Water, +25 Oxygen).");
            break;

        case EVENT_NONE:
        default:
            break;
    }

    return result;
}

struct EventResult triggerDailyEvent(struct Game *game) {
    if (game == NULL) {
        struct EventResult empty = {0};
        return empty;
    }

    int roll = rand() % 100;
    if (roll < 60) {
        return applyEvent(game, EVENT_NONE);
    }

    enum EventType chosen = (enum EventType)(1 + (rand() % 6));
    return applyEvent(game, chosen);
}
