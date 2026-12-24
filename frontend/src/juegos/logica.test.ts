import { describe, expect, test } from "vitest";
import { crearAzar } from "@/motor/azar";
import * as balanza from "./balanza/logica";
import * as calculo from "./calculo/logica";
import * as camino from "./camino/logica";
import * as cuadricula from "./cuadricula/logica";
import * as distinto from "./el-distinto/logica";
import * as doble from "./doble-via/logica";
import * as eco from "./eco/logica";
import * as falsa from "./falsa-alarma/logica";
import * as justo from "./justo-a-tiempo/logica";
import * as luces from "./luces/logica";
import * as orbita from "./orbita/logica";
import * as patron from "./patron/logica";
import * as pulso from "./pulso/logica";
import * as rastro from "./rastro/logica";
import * as secuencia from "./secuencia/logica";
import * as tinta from "./tinta/logica";
import * as trazo from "./trazo/logica";
import * as triqui from "./triqui/logica";
import * as infinito from "./triqui-infinito/logica";
import { blancos } from "./punteria/logica";
import { numeroDe } from "./cifras/logica";

const SEMILLAS = Array.from({ length: 25 }, (_, i) => `prueba-${i}`);

test("la misma semilla da la misma partida", () => {
  for (const crear of [secuencia.crearOrden, tinta.palabras, blancos, trazo.camino, orbita.crearOrbitas])
    expect(crear("a")).toEqual(crear("a"));
  expect(secuencia.crearOrden("a")).not.toEqual(secuencia.crearOrden("b"));
});

test("secuencia y cifras no repiten seguido", () => {
  for (const s of SEMILLAS) {
    secuencia.crearOrden(s).forEach((c, i, o) => expect(c).not.toBe(o[i + 1]));
    const numero = numeroDe(s, 9, 0);
    expect(numero).toMatch(/^[1-9]\d{8}$/);
    expect(numero).not.toMatch(/(\d)\1/);
  }
});

test("cuadrícula crece y nunca marca más de la mitad", () => {
  for (let nivel = 1; nivel < 30; nivel++) {
    const { lado, marcadas } = cuadricula.tableroDe("s", nivel);
    expect(new Set(marcadas).size).toBe(marcadas.length);
    expect(marcadas.length).toBeLessThanOrEqual((lado * lado) / 2);
  }
});

test("falsa alarma castiga los errores", () => {
  const lista = falsa.estimulos("s", 12);
  expect(lista.filter((e) => e.circulo)).toHaveLength(8);
  expect(falsa.puntuar([300, 400], 0)).toBe(350);
  expect(falsa.puntuar([300, 400], 2)).toBe(470);
  expect(falsa.puntuar([], 20)).toBeLessThanOrEqual(2500);
});

test("justo a tiempo mide antes y después de la marca", () => {
  expect(justo.errorDe(900, 1000)).toBe(-100);
  expect(justo.errorDe(9000, 1000)).toBe(500);
  expect(justo.puntuar([-100, 50])).toBe(75);
});

test("doble vía invierte con la flecha hueca", () => {
  expect(doble.correcta({ apunta: "izquierda", hueca: false })).toBe("izquierda");
  expect(doble.correcta({ apunta: "izquierda", hueca: true })).toBe("derecha");
});

test("eco tiene coincidencias y quedarse callado no da buen puntaje", () => {
  for (const s of SEMILLAS) {
    const lista = eco.serie(s);
    const ecos = lista.flatMap((_, i) => (eco.esEco(lista, i) ? [i] : []));
    expect(ecos.length).toBeGreaterThan(1);
    expect(eco.puntuar(lista, new Set(ecos))).toBe(100);
    expect(eco.puntuar(lista, new Set())).toBeLessThan(97);
  }
});

test("el distinto se vuelve más difícil", () => {
  expect(distinto.diferencia(20)).toBeLessThan(distinto.diferencia(1));
  const { lado, distinta, comun, otro } = distinto.tableroDe("s", 10);
  expect(distinta).toBeLessThan(lado * lado);
  expect(comun).not.toBe(otro);
});

test("cálculo dice la verdad sobre cada cuenta", () => {
  for (const { texto, correcta } of calculo.cuentas("s")) {
    const [a, signo, b, , c] = texto.split(" ");
    const real = signo === "+" ? +a + +b : signo === "−" ? +a - +b : +a * +b;
    expect(real === +c, texto).toBe(correcta);
    expect(+c).toBeGreaterThanOrEqual(0);
  }
});

test("la balanza nunca empata", () => {
  const { pesos, pesajes } = balanza.crear("s");
  for (const p of pesajes)
    expect(balanza.pesar(pesos, p.izquierda)).not.toBe(balanza.pesar(pesos, p.derecha));
});

test("luces se resuelve en el mínimo anunciado", () => {
  for (const s of SEMILLAS)
    luces.TABLEROS.forEach((minimo, n) => {
      const tablero = luces.tableroDe(s, n);
      expect(tablero.some(Boolean)).toBe(true);
      const solucion = luces.solucion(s, n);
      expect(solucion).toHaveLength(minimo);
      expect(solucion.reduce(luces.tocar, tablero).some(Boolean)).toBe(false);
    });
});

test("camino siempre tiene solución y se puede deshacer", () => {
  for (const s of SEMILLAS)
    camino.TABLEROS.forEach(({ casillas }, n) => {
      const tablero = camino.tableroDe(s, n);
      expect(tablero.ruta.length, `${s} ${n}`).toBeGreaterThanOrEqual(casillas - 2);
      const linea = tablero.ruta.slice(1).reduce(
        (l, i) => camino.mover(tablero, l, i),
        [tablero.ruta[0]]
      );
      expect(linea).toEqual(tablero.ruta);
      expect(camino.mover(tablero, linea, tablero.ruta[1])).toEqual(tablero.ruta.slice(0, 2));
    });
});

test("patrón tiene cuatro opciones distintas y una correcta", () => {
  for (const s of SEMILLAS)
    for (let nivel = 1; nivel <= 20; nivel++) {
      const { opciones, correcta } = patron.preguntaDe(s, nivel);
      expect(new Set(opciones.map((o) => JSON.stringify(o))).size).toBe(4);
      expect(correcta).toBeGreaterThanOrEqual(0);
    }
});

test("pulso mide el desvío contra el ritmo", () => {
  expect(pulso.puntuar([0, 500, 1000, 1500], 500)).toBe(0);
  expect(pulso.puntuar([0, 520, 1000], 500)).toBe(20);
});

test("las bolas de rastro no se salen", () => {
  const { bolas, objetivos } = rastro.rondaDe("s", 3, 2);
  expect(new Set(objetivos).size).toBe(rastro.OBJETIVOS);
  for (let i = 0; i < 600; i++) rastro.avanzar(bolas, 16);
  for (const b of bolas) {
    expect(b.x).toBeGreaterThanOrEqual(rastro.RADIO);
    expect(b.y).toBeLessThanOrEqual(100 - rastro.RADIO);
  }
});

describe("trazo", () => {
  test("recorrer el camino llega al final y salirse se nota", () => {
    for (const s of SEMILLAS) {
      const muestras = trazo.camino(s);
      let avance = 0;
      for (const m of muestras) {
        const nuevo = trazo.avanzar(muestras, avance, m);
        expect(nuevo).not.toBe("fuera");
        avance = nuevo as number;
      }
      expect(avance).toBe(muestras.length - 1);
      expect(trazo.avanzar(muestras, 0, { x: 50, y: 99 })).toBe("fuera");
    }
  });
  test("no se puede saltar al final", () => {
    const muestras = trazo.camino("s");
    expect(trazo.avanzar(muestras, 0, muestras.at(-1)!)).toBe("fuera");
  });
});

test("cada órbita se puede alcanzar", () => {
  for (const s of SEMILLAS.slice(0, 8)) {
    const e = orbita.crearEstado(s);
    for (let salto = 0; salto < 25; salto++) {
      // Prueba soltar en cada instante hasta encontrar uno que llegue
      let llego = false;
      for (let espera = 0; espera < orbita.PACIENCIA && !llego; espera += 16) {
        const ensayo = structuredClone({ ...e, orbitas: e.orbitas.slice(0, salto + 2) });
        orbita.soltar(ensayo);
        while (!ensayo.perdio && !llego) llego = orbita.avanzar(ensayo, 16);
        if (llego) Object.assign(e, { ...ensayo, orbitas: e.orbitas });
        else orbita.avanzar(e, 16);
      }
      expect(llego, `${s}, salto ${salto}`).toBe(true);
    }
  }
});

test("la máquina del triqui no pierde cuando no se descuida", () => {
  const azar = crearAzar("s");
  for (let partida = 0; partida < 15; partida++) {
    const t = triqui.vacio();
    for (let turno = 0; triqui.libres(t).length && !triqui.lineaGanadora(t); turno++) {
      if (turno % 2) t[triqui.jugadaMaquina(t, 6, azar)] = "O";
      else {
        const casillas = triqui.libres(t);
        t[casillas[Math.floor(azar() * casillas.length)]] = "X";
      }
    }
    const linea = triqui.lineaGanadora(t);
    if (linea) expect(t[linea[0]]).toBe("O");
  }
});

describe("triqui infinito", () => {
  test("solo quedan tres fichas y se va la más vieja", () => {
    const mesa = [0, 1, 5, 6].reduce((m, i) => infinito.poner(m, "X", i), infinito.mesaVacia());
    expect(mesa.X).toEqual([1, 5, 6]);
  });
  test("la máquina sabe que las fichas desaparecen", () => {
    // Con 0 y 1 puestas, jugar 2 parece ganar; pero el 0 es la ficha más vieja y se va.
    // X amenaza cerrar 6-7-8, así que la única buena es tapar el 8.
    const mesa = { X: [3, 6, 7], O: [0, 1, 5] };
    expect(infinito.lineaDe(infinito.poner(mesa, "O", 2).O)).toBeUndefined();
    expect(infinito.mejorJugada(mesa, "O", 6, crearAzar("s"))).toBe(8);
  });
  test("gana cuando puede", () => {
    const mesa = { X: [0, 5, 7], O: [8, 2, 4] };
    expect(infinito.mejorJugada(mesa, "O", 6, crearAzar("s"))).toBe(6);
  });
});
