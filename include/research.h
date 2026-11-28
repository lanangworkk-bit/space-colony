#ifndef RESEARCH_H
#define RESEARCH_H

#include "game.h"

void initTechnologies(struct Game *game);
int unlockTechnology(struct Game *game, int techId);
void printResearchTree(const struct Game *game);

#endif
