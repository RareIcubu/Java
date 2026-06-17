package org.example;



import java.util.Random;
import java.util.ArrayList;
import java.util.List;
public class Problem {
    private int n, lowerBound, upperBound;
    private long seed;
    private List<Przedmiot> przedmioty; 
    public Problem(int n, long seed, int lowerBound, int upperBound) {
        this.n = n;
        this.seed = seed;
        this.lowerBound = lowerBound;
        this.upperBound = upperBound;
        this.przedmioty = new ArrayList<>();

        Random random = new Random(seed);

        for (int i = 0; i < n; i++) {
            int waga = random.nextInt((upperBound - lowerBound) + 1) + lowerBound;
            int wartosc = random.nextInt((upperBound - lowerBound) + 1) + lowerBound;

            przedmioty.add(new Przedmiot(waga, wartosc, i));
        }
    }
    public Problem(int n, long seed) {
        this(n, seed, 1, 10);
    }

    public List<Przedmiot> getPrzedmioty() { return przedmioty; }
    
    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append("Problem Plecakowy:\n");
        sb.append("Liczba elementów: ").append(n).append("\n");
        sb.append("Przedział losowania: <").append(lowerBound).append(", ").append(upperBound).append(">\n");
        sb.append("Przedmioty:\n");
        for (int i = 0; i < przedmioty.size(); i++) {
            sb.append("Nr ").append(i + 1).append(": ").append(przedmioty.get(i).toString()).append("\n");
        }
        return sb.toString();
    }

    public Result Solve(int capacity){
        this.przedmioty.sort( (a,b) -> {
            double valA = (double) a.wartosc/a.waga;
            double valB = (double) b.wartosc/b.waga;

            // Zmiana kolejności argumentów wymusza sortowanie malejące!
            return Double.compare(valB, valA);
        });

        Result result = new Result();
        int pozostalaPojemnosc = capacity;

        for (Przedmiot p : this.przedmioty) {
            if (pozostalaPojemnosc == 0) {
                break;
            }

            int ilosc = pozostalaPojemnosc / p.waga;

            if (ilosc > 0) {
                result.dodajPrzedmiot(p, ilosc);
                pozostalaPojemnosc -= (ilosc * p.waga);
            }
        }
        return result;
    }    
}
