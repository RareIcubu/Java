package org.example;

import java.util.Scanner;

public class Main {
    public static void main(String[] args) {

        int seed;
        int n;
        int capacity;

        Scanner scanner = new Scanner(System.in);
        System.out.print("Podaj seed: ");
        seed = scanner.nextInt();
        System.out.print("Podaj ilość przedmiotów: ");
        n = scanner.nextInt();
        System.out.print("Podaj pojemność plecaka: ");
        capacity = scanner.nextInt();

        Problem problem = new Problem(n, seed);

        System.out.println("\n--- WYGENEROWANE PRZEDMIOTY ---");
        System.out.println(problem);

        Result result = problem.Solve(capacity);

        System.out.println("\n--- WYNIK ALGORYTMU ZACHŁANNEGO ---");
        System.out.println(result.toString());
    }
}