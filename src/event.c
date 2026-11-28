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
