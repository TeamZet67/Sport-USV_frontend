import { ADMIN, STUDENT } from '../support/e2e';

/**
 * TC-119 (Testiny) / KAN-51 (Jira): an admin adds a facility, a student
 * sees it in the catalog, then the admin deletes it. The facility name is
 * unique per run, so the test can be rerun on the same database.
 */
describe('Admin – gestionarea facilităților', () => {
  const facilityName = `E2E Teren ${Date.now()}`;

  it('adaugă o facilitate, o afișează studentului și o șterge', () => {
    // 1. Admin login lands on the admin home page.
    cy.login(ADMIN.email, ADMIN.password);
    cy.location('pathname').should('eq', '/admin/bookings');

    // 2. Facilities management page.
    cy.visit('/admin/facilities');
    cy.contains('h1', 'Gestionare facilități').should('be.visible');

    // 3. Submitting the empty form shows the validation messages.
    cy.contains('button', 'Adaugă facilitate').click();
    cy.get('[role="dialog"]').within(() => {
      cy.contains('Adaugă facilitate').should('be.visible');
      cy.contains('button', /^Adaugă$/).click();
      cy.contains('Numele este obligatoriu.').should('be.visible');
      cy.contains('Capacitatea trebuie să fie un număr întreg').should(
        'be.visible',
      );
    });

    // 4. Fill in a valid facility and save it.
    cy.get('[role="dialog"]').within(() => {
      cy.fieldByLabel('Nume').type(facilityName);
      cy.fieldByLabel('Locație').type('Campus USV, corp E2E');
      cy.fieldByLabel('Capacitate').type('20');
      cy.fieldByLabel('Durată slot').should('have.value', '60');
      cy.contains('button', /^Adaugă$/).click();
    });
    cy.get('[role="dialog"]').should('not.exist');
    cy.contains(`Facilitatea „${facilityName}” a fost adăugată.`).should(
      'be.visible',
    );
    cy.contains('tr', facilityName).within(() => {
      cy.contains('Activ').should('be.visible');
    });

    // 5. The student sees the new facility in the catalog.
    cy.login(STUDENT.email, STUDENT.password);
    cy.location('pathname').should('eq', '/facilities');
    cy.visit(`/facilities?q=${encodeURIComponent(facilityName)}`);
    cy.contains(facilityName).should('be.visible');

    // 6. The admin deletes the facility.
    cy.login(ADMIN.email, ADMIN.password);
    cy.location('pathname').should('eq', '/admin/bookings');
    cy.visit('/admin/facilities');
    cy.get(`[aria-label="Șterge ${facilityName}"]`).click();
    cy.get('[role="dialog"]').within(() => {
      cy.contains('Ștergere facilitate').should('be.visible');
      cy.contains(facilityName).should('be.visible');
      cy.contains('button', /^Șterge$/).click();
    });
    cy.contains(`Facilitatea „${facilityName}” a fost ștearsă.`).should(
      'be.visible',
    );
    cy.contains('tr', facilityName).should('not.exist');
  });
});
