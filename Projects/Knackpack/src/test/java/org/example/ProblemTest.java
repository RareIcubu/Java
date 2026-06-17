package org.example;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

public class ProblemTest {

    @Test
    public void testCzyZwracaElementGdyPojemnoscPozwala() {
        Problem problem = new Problem(5, 12345L);
        Result result = problem.Solve(20); 

        assertFalse(result.getWybranePrzedmioty().isEmpty(), "Rozwiązanie nie powinno być puste, gdy pojemność jest wystarczająca.");
        assertTrue(result.getSumarycznaWaga() > 0, "Suma wag powinna być większa od 0.");
        assertTrue(result.getSumarycznaWartosc() > 0, "Suma wartości powinna być większa od 0.");
    }

    @Test
    public void testCzyZwracaPusteRozwiazanieDlaZbytMalejPojemnosci() {
        Problem problem = new Problem(5, 12345L);
        Result result = problem.Solve(0);

        assertTrue(result.getWybranePrzedmioty().isEmpty(), "Lista przedmiotów powinna być pusta.");
        assertEquals(0, result.getSumarycznaWaga(), "Suma wag powinna wynosić dokładnie 0.");
        assertEquals(0, result.getSumarycznaWartosc(), "Suma wartości powinna wynosić dokładnie 0.");
    }

    @Test
    public void testCzyPrzedmiotyMieszczaSieWPrzedziale() {
        int n = 50; 
        int lowerBound = 1;
        int upperBound = 10;
        Problem problem = new Problem(n, 999L, lowerBound, upperBound);

        List<Przedmiot> listaPrzedmiotow = problem.getPrzedmioty();

        assertNotNull(listaPrzedmiotow, "Lista przedmiotów nie powinna być nullem.");
        assertEquals(n, listaPrzedmiotow.size(), "Lista powinna zawierać dokładnie N elementów.");

        for (Przedmiot p : listaPrzedmiotow) {
            assertTrue(p.waga >= lowerBound && p.waga <= upperBound,
                    "Waga przedmiotu (" + p.waga + ") wykracza poza przedział!");
            assertTrue(p.wartosc >= lowerBound && p.wartosc <= upperBound,
                    "Wartość przedmiotu (" + p.wartosc + ") wykracza poza przedział!");
        }
    }

    @Test
    public void testPoprawnosciKonkretnejInstancji() {
        int n = 10;
        long seed = 1L;
        int capacity = 15;
        Problem problem = new Problem(n, seed);
        Result result = problem.Solve(capacity);

        assertEquals(15, result.getSumarycznaWaga(), "Nieprawidłowa sumaryczna waga dla seed=1, n=10, cap=15");
        assertEquals(25, result.getSumarycznaWartosc(), "Nieprawidłowa sumaryczna wartość dla seed=1, n=10, cap=15");
        assertEquals(1, result.getWybranePrzedmioty().size(), "Powinien zostać wybrany tylko jeden rodzaj przedmiotu (wielokrotnie).");
    }
}