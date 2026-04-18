"use strict";

// Fill the buffer with the values that define a rectangle.
function _setRectangle(gl, x, y, width, height) {
    const x1 = x;
    const x2 = x + width;
    const y1 = y;
    const y2 = y + height;

    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([
            x1, y1,
            x2, y1,
            x1, y2,
            x1, y2,
            x2, y1,
            x2, y2,
        ]),
        gl.STATIC_DRAW
    );
}

function setRectangle(gl, x, y, width, height) {
    const x1 = x;
    const x2 = x + width;
    const y1 = y;
    const y2 = y + height;

    return new Float32Array([
        x1, y1,
        x2, y1,
        x1, y2,
        x1, y2,
        x2, y1,
        x2, y2,
    ]);
}


const levcap = 33;
const levmin = 20;
const opacap = 0.7;
const opamin = 0.4;
const boxsize = 60;

function newBox() {
    return {
        "lev": 0, // levcap,
        "sca": 0.998, // 1,
        "pre": 0,
        "opa": (0.4 + (Math.random() - 0.4)),
        "nxt": Math.floor(Math.random() * 10),
    }
}

function _drawBoxes(gl, colors, colorLocation, now) {
    const gutter = 5;

    const lines = parseInt(gl.canvas.height / (boxsize + gutter)) + 1;
    const columns = parseInt(gl.canvas.width / (boxsize + gutter)) + 1;

    var colorindex = 0;

    // draw square boxes
    for(var line = 0; line < lines; line++) {
        for(var column = 0; column < columns; column++) {
            setRectangle(
                gl,
                (column * boxsize) + ((column + 1) * gutter),
                (line * boxsize) + ((line + 1) * gutter),
                boxsize,
                boxsize
            );

            if(colorindex >= colors.length) {
                colors.push(newBox());
            }

            const box = colors[colorindex];

            if(now > box.pre + box.nxt) {
                box.opa = (box.opa * box.sca);

                if(box.opa > opacap) {
                    box.opa = opacap;
                    box.sca = 0.998;
                }

                if(box.opa < opamin) {
                    box.opa = opamin;
                    box.sca = 1.002;
                }

                box.pre = now;
            }

            /*
            if(now > box.pre + box.nxt) {
                box.lev = (box.lev + box.sca);

                if(box.lev > levcap) {
                    box.lev = levcap;
                    box.sca = -box.sca;
                }

                if(box.lev < levmin) {
                    box.lev = levmin;
                    box.sca = -box.sca;
                }

                box.pre = now;
            }
            */

            gl.uniform4f(colorLocation, 10 / 255, 14 / 255, 18 / 255, box.opa);

            // Draw the rectangle (double triangle)
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            colorindex += 1;
        }
    }

    return colors;
}


/*
function drawBoxes(gl, colors, colorLocation, now) {
    const gutter = 5;

    const lines = parseInt(gl.canvas.height / (boxsize + gutter)) + 1;
    const columns = parseInt(gl.canvas.width / (boxsize + gutter)) + 1;

    const _boxes = lines * columns;
    const _points = _boxes * 12;

    if(precomputed.length == _points) {
        if(lastdump + 1000 < now) {
            console.log("PRECOMPUTED", now, xcalls, _boxes, _points);
            lastdump = now;
        }

        gl.bufferData(gl.ARRAY_BUFFER, precomputed, gl.STATIC_DRAW);
        gl.uniform4f(colorLocation, (now / 100) / 255, (now / 200) / 255, (now / 300) / 255, 1);

        gl.drawArrays(gl.TRIANGLES, 0, _points);
        xcalls += 1;

        return;
    }

    console.log("PRECOMPUTING");
    precomputed_boxes = new Float32Array(_points);
    precomputed_colors = new Float32Array(_boxes);

    var colorindex = 0;
    var nextspot = 0;

    // draw square boxes
    for(var line = 0; line < lines; line++) {
        for(var column = 0; column < columns; column++) {
            let points = setRectangle(
                gl,
                (column * boxsize) + ((column + 1) * gutter),
                (line * boxsize) + ((line + 1) * gutter),
                boxsize,
                boxsize
            );

            gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
            precomputed_boxes.set(points, nextspot);
            nextspot += 12;

            if(colorindex >= colors.length) {
                colors.push(newBox());
            }

            const box = colors[colorindex];
            gl.uniform4f(colorLocation, (now / 100) / 255, (now / 200) / 255, (now / 300) / 255, 1);

            // Draw the rectangle (double triangle)
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            xcalls += 1;

            colorindex += 1;
        }
    }

    if(lastdump + 1000 < now) {
        console.log("DEFAULT", now, xcalls, _boxes, _points, precomputed.length);
        lastdump = now;
    }
}
*/

const boxes_map = {
    "points": new Float32Array(),
    "colors": new Float32Array(),
    "values": [],
    "boxes": 0,
    "lines": 0,
    "columns": 0,
    "gutter": 5,
    "size": 40,
};

var lastdump = 0;
var xcalls = 0;

function getColorBuffer(red, green, blue) {
    return [
        red, green, blue, 1.0,
        red, green, blue, 1.0,
        red, green, blue, 1.0,
        red, green, blue, 1.0,
        red, green, blue, 1.0,
        red, green, blue, 1.0
    ];
}

function computeBoxes(gl, map) {
    map.lines = parseInt(gl.canvas.height / (map.size + map.gutter)) + 1;
    map.columns = parseInt(gl.canvas.width / (map.size + map.gutter)) + 1;
    map.boxes = (map.lines * map.columns);

    map.points = new Float32Array(map.boxes * 12);
    map.colors = new Float32Array(map.boxes * 24);
    map.values = [];

    var points_index = 0;
    var colors_index = 0;

    console.log("Computing:", map.lines, "lines", map.columns, "columns", map.boxes, "boxes");

    for(var line = 0; line < map.lines; line++) {
        for(var column = 0; column < map.columns; column++) {
            let points = setRectangle(
                gl,
                (column * map.size) + ((column + 1) * map.gutter),
                (line * map.size) + ((line + 1) * map.gutter),
                map.size,
                map.size
            );

            map.points.set(points, points_index);
            points_index += points.length;

            let box = {
                "value": Math.random(),
                "ratio": Math.random() / 30,
                "direction": 1,
            };

            map.values.push(box);

            let color = getColorBuffer(box.value, box.value, box.value);
            map.colors.set(color, colors_index);
            colors_index += color.length;
        }
    }

    return map;
}

function colorizeBoxes(now, map) {
    for(var n = 0; n < map.boxes; n++) {
        const offset = n * 24;
        const box = map.values[n];

        if(box.direction > 0) {
            let multiplier = 1 + box.ratio;
            box.value = (box.value * multiplier);

            if(box.value > 1) {
                box.value = 1;
                box.direction = -1;
            }

        } else {
            let multiplier = 1 - box.ratio;
            box.value = (box.value * multiplier);

            if(box.value < 0.02) {
                box.value = 0.02;
                box.direction = 1;
            }
        }

        let newcolor = getColorBuffer(box.value, box.value, box.value);
        map.colors.set(newcolor, offset);
    }
}

function computeRequired(gl, map) {
    const lines = parseInt(gl.canvas.height / (map.size + map.gutter)) + 1;
    const columns = parseInt(gl.canvas.width / (map.size + map.gutter)) + 1;

    return (lines != map.lines || columns != map.columns)
}

function main() {
    const canvas = document.querySelector("#glcanvas");
    // Initialize the GL context
    const gl = canvas.getContext("webgl");

    // Only continue if WebGL is available and working
    if(gl === null) {
        alert("Unable to initialize WebGL. Your browser or machine may not support it.");
        return;
    }

    // Use our boilerplate utils to compile the shaders and link into a program
    var program = webglUtils.createProgramFromScripts(gl, ["vertex-shader-2d", "fragment-shader-2d"]);

    // Binding shaders variables locations
    var positionLocation = gl.getAttribLocation(program, "a_position");
    var colorLocation = gl.getAttribLocation(program, "a_color");
    var resolutionLocation = gl.getUniformLocation(program, "u_resolution");

    // Create a buffer for positions and colors
    var positionBuffer = gl.createBuffer();
    var colorBuffer = gl.createBuffer();

    function drawBoxes(now, map) {
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, map.points, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, map.colors, gl.STATIC_DRAW);

        gl.drawArrays(gl.TRIANGLES, 0, map.points.length / 2);
    }

    function frameRender(now) {
        webglUtils.resizeCanvasToDisplaySize(gl.canvas);

        // Tell WebGL how to convert from clip space to pixels
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

        // Clear the canvas
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        // Tell it to use our program (pair of shaders)
        gl.useProgram(program);

        //
        // Check if computed data are still up-to-date
        //
        if(computeRequired(gl, boxes_map)) {
            computeBoxes(gl, boxes_map);
        }

        //
        // Link Locations
        //
        gl.enableVertexAttribArray(positionLocation);

        // Bind the position buffer.
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

        // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER)
        var size = 2;          // 2 components per iteration
        var type = gl.FLOAT;   // the data is 32bit floats
        var normalize = false; // don't normalize the data
        var stride = 0;        // 0 = move forward size * sizeof(type) each iteration to get the next position
        var offset = 0;        // start at the beginning of the buffer

        gl.vertexAttribPointer(positionLocation, size, type, normalize, stride, offset);

        //
        // Link Colors
        //
        gl.enableVertexAttribArray(colorLocation);

        // Bind the position buffer.
        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);

        // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER)
        var size = 4;          // 4 components per iteration
        var type = gl.FLOAT;   // the data is 32bit floats
        var normalize = false; // don't normalize the data
        var stride = 0;        // 0 = move forward size * sizeof(type) each iteration to get the next position
        var offset = 0;        // start at the beginning of the buffer

        gl.vertexAttribPointer(colorLocation, size, type, normalize, stride, offset);

        // Set the resolution
        gl.uniform2f(resolutionLocation, gl.canvas.width, gl.canvas.height);

        // Update and Refresh Square Boxes
        colorizeBoxes(now, boxes_map);
        drawBoxes(now, boxes_map);

        // Schedule next frame
        requestAnimationFrame(frameRender);
    }

    requestAnimationFrame(frameRender);
}

main();
