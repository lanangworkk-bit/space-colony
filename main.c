#include "game.h"

int main(void) {
    struct Game colony;

    initGame(&colony);
    printColonyStatus(&colony);

    return 0;
}
