package org.example;

import java.util.ArrayList;
import java.util.List;

public class Result {
    private List<String> wybranePrzedmioty; // Trzyma informacje o włożonych przedmiotach
    private int sumarycznaWartosc;
    private int sumarycznaWaga;

    public Result() {
        this.wybranePrzedmioty = new ArrayList<>();
        this.sumarycznaWartosc = 0;
        this.sumarycznaWaga = 0;
    }

    // Metoda pomocnicza dla metody Solve
    public void dodajPrzedmiot(Przedmiot p, int ilosc) {
        this.wybranePrzedmioty.add("Przedmiot nr " + (p.id + 1) + " (waga: " + p.waga + ", wartość: " + p.wartosc + ") - Ilość: " + ilosc);
        this.sumarycznaWartosc += (p.wartosc * ilosc);
        this.sumarycznaWaga += (p.waga * ilosc);
    }

    public List<String> getWybranePrzedmioty() { return wybranePrzedmioty; }
    public int getSumarycznaWartosc() { return sumarycznaWartosc; }
    public int getSumarycznaWaga() { return sumarycznaWaga; }
    
    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append("Rozwiązanie:\n");
        sb.append("Sumaryczna waga: ").append(sumarycznaWaga).append("\n");
        sb.append("Sumaryczna wartość: ").append(sumarycznaWartosc).append("\n");
        sb.append("Zawartość plecaka:\n");
        for (String info : wybranePrzedmioty) {
            sb.append("- ").append(info).append("\n");
        }
        return sb.toString();
    }
}