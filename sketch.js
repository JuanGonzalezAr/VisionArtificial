let video;
let frameAnterior; 

let threshold; 
let limiteMovimientoVeloz; 

let particulas = []; 
let lineas = []; 

let sliderThreshold;
let sliderLimite;

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO);
  video.size(windowWidth / 4, windowHeight / 4); 
  video.hide();
  
  frameAnterior = createImage(windowWidth / 4, windowHeight / 4);

 
  sliderThreshold = createSlider(5, 100, 30, 1);
  sliderThreshold.position(20, 30);
  sliderThreshold.style('width', '150px');

  sliderLimite = createSlider(50, 500, 190, 1);
  sliderLimite.position(20, 80);
  sliderLimite.style('width', '150px');
}

function draw() {
  background(0, 40); 
  
  
  threshold = sliderThreshold.value();
  limiteMovimientoVeloz = sliderLimite.value();

  fill(255);
  noStroke();
  textSize(14);
  textAlign(LEFT, BOTTOM);
  text(`Threshold (Filtro de Ruido): ${threshold}`, 20, 25);
  text(`Límite Brusco (Sensibilidad): ${limiteMovimientoVeloz}`, 20, 75);
  

  video.loadPixels();
  frameAnterior.loadPixels();

  let pixelesActivos = []; 

  if (video.pixels.length > 0) {
    for (let x = 0; x < video.width; x += 4) {
      for (let y = 0; y < video.height; y += 4) {
        let i = (x + y * video.width) * 4;
        
        let r1 = video.pixels[i];
        let g1 = video.pixels[i+1];
        let b1 = video.pixels[i+2];
        
        let r2 = frameAnterior.pixels[i];
        let g2 = frameAnterior.pixels[i+1];
        let b2 = frameAnterior.pixels[i+2];
        
        let d = dist(r1, g1, b1, r2, g2, b2);

        if (d > threshold) {
          pixelesActivos.push(createVector(x * 4, y * 4));

          if (random() < 0.4 && particulas.length < 1500) { 
            particulas.push(new Particula(x * 4, y * 4));
          }
        }
      }
    }
    
    if (pixelesActivos.length > limiteMovimientoVeloz) {
      let cantidadLineas = map(pixelesActivos.length, limiteMovimientoVeloz, 400, 2, 8);
      
      for (let j = 0; j < cantidadLineas; j++) {
        let p = random(pixelesActivos); 
        if (p && lineas.length < 250) {
          lineas.push(new LineaCinetica(p.x, p.y));
        }
      }
    }

    frameAnterior.copy(video, 0, 0, video.width, video.height, 0, 0, frameAnterior.width, frameAnterior.height);
  }

  
  for (let i = particulas.length - 1; i >= 0; i--) {
    particulas[i].actualizar();
    particulas[i].dibujar();
    if (particulas[i].estaMuerta()) particulas.splice(i, 1);
  }

  for (let i = lineas.length - 1; i >= 0; i--) {
    lineas[i].actualizar();
    lineas[i].dibujar();
    if (lineas[i].estaMuerta()) lineas.splice(i, 1);
  }
}

class Particula {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.vida = 255;
  }
  actualizar() {
    this.pos.add(this.vel);
    this.vida -= 10; 
  }
  dibujar() {
    noStroke();
    fill(0, 200, 255, this.vida);
    circle(this.pos.x, this.pos.y, random(2, 5));
  }
  estaMuerta() { return this.vida <= 0; }
}

class LineaCinetica {
  constructor(x, y) {
    this.origen = createVector(x, y);
    let angulo = random(TWO_PI);
    let velocidad = random(15, 30); 
    this.vel = createVector(cos(angulo) * velocidad, sin(angulo) * velocidad);
    this.posActual = createVector(x, y);
    this.vida = 255;
  }
  actualizar() {
    this.posActual.add(this.vel);
    this.vida -= 20; 
  }
  dibujar() {
    stroke(200, 255, 255, this.vida); 
    strokeWeight(random(0.5, 2));
    line(this.origen.x, this.origen.y, this.posActual.x, this.posActual.y);
  }
  estaMuerta() { return this.vida <= 0; }
}