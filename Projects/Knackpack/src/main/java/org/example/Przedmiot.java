package org.example;
public class Przedmiot {
    public int waga;
    public int wartosc;
    
    public int id;
    
    public Przedmiot(int waga, int wartosc, int id) {
        this.id = id;
        this.waga = waga;
        this.wartosc = wartosc;
    }

    @Override
    public String toString() {
        return "[Waga: " + waga + ", Wartość: " + wartosc + "]";
    }
}