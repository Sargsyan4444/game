const map = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,0,1,0,1,1,1,1,1,1,0,1],
    [1,0,1,0,0,1,0,1,0,0,1,0,0,0,0,0,0,1,0,1],
    [1,0,1,0,1,1,0,1,1,1,1,1,1,1,0,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,2,0,0,0,0,1,0,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,3,0,1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const player = { x: 1, y: 1, hp: 3, inventory: [] };
const enemies = [
    { x: 2, y: 2 },
    { x: 5, y: 1 },
    { x: 8, y: 5 },
    { x: 15, y: 3 }
];
const items = [{ x: 8, y: 5 }];
const weapons = [{ x: 9, y: 5 }];

function drawMap() {
    const $field = $("#field");
    $field.empty();

    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[y].length; x++) {
            const $cell = $("<div class='cell'></div>");
            $cell.addClass(map[y][x] === 1 ? "wall" : "floor");

            if (player.x === x && player.y === y) {
                $cell.addClass("player");
            } else if (enemies.some(e => e.x === x && e.y === y)) {
                $cell.addClass("enemy");
            } else if (items.some(i => i.x === x && i.y === y)) {
                $cell.addClass("item");
            } else if (weapons.some(w => w.x === x && w.y === y)) {
                $cell.addClass("weapon");
            }

            $field.append($cell);
        }
    }

    $("#hp").text(player.hp);
    $("#inventory").text(player.inventory.length ? player.inventory.join(", ") : "Пусто");
}

function movePlayer(dx, dy) {
    const newX = player.x + dx;
    const newY = player.y + dy;

    if (map[newY]?.[newX] === 1) return;

    // Enemy encounter
    const enemy = enemies.find(e => e.x === newX && e.y === newY);
    if (enemy) {
        player.hp--;
        if (player.hp <= 0) {
            alert("Вы проиграли!");
            return;
        }
        enemies.splice(enemies.indexOf(enemy), 1); // remove enemy
    }

    // Pick up item
    const item = items.find(i => i.x === newX && i.y === newY);
    if (item) {
        player.inventory.push("Зелье");
        items.splice(items.indexOf(item), 1);
    }

    // Pick up weapon
    const weapon = weapons.find(w => w.x === newX && w.y === newY);
    if (weapon) {
        player.inventory.push("Меч");
        weapons.splice(weapons.indexOf(weapon), 1);
    }

    player.x = newX;
    player.y = newY;

    drawMap();
    moveEnemies();
}

function moveEnemies() {
    for (const enemy of enemies) {
        const dx = player.x > enemy.x ? 1 : player.x < enemy.x ? -1 : 0;
        const dy = player.y > enemy.y ? 1 : player.y < enemy.y ? -1 : 0;
        const newX = enemy.x + dx;
        const newY = enemy.y + dy;

        if (map[newY]?.[newX] === 0 && !(newX === player.x && newY === player.y)) {
            enemy.x = newX;
            enemy.y = newY;
        }

        if (enemy.x === player.x && enemy.y === player.y) {
            player.hp--;
            if (player.hp <= 0) {
                alert("Вас убили!");
            }
        }
    }
}

$(document).ready(function() {
    drawMap();

    $(document).on("keydown", function(e) {
        if (e.key === "ArrowUp") movePlayer(0, -1);
        else if (e.key === "ArrowDown") movePlayer(0, 1);
        else if (e.key === "ArrowLeft") movePlayer(-1, 0);
        else if (e.key === "ArrowRight") movePlayer(1, 0);
    });

    // Move enemies automatically every 500ms
    setInterval(function() {
        moveEnemies();
        drawMap();
    }, 500);
});
