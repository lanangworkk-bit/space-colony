CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -Iinclude
TARGET = space_colony

SRCS = main.c \
       src/game.c \
       src/resource.c \
       src/population.c \
       src/event.c

all: $(TARGET)

$(TARGET): $(SRCS)
	$(CC) $(CFLAGS) $(SRCS) -o $(TARGET)

clean:
	rm -f $(TARGET) $(TARGET).exe *.o src/*.o

.PHONY: all clean
