import { ADMIN, STUDENT } from '../support/e2e';

/**
 * KAN-63 (Jira): the administrator opens the statistics page from the
 * menu, changes the period, downloads the CSV export and sees the
 * validation of an inverted period. Students cannot open the page.
 */
describe('Admin – statistici', () => {
  it('afișează ocuparea și descarcă exportul CSV', () => {
    cy.login(ADMIN.email, ADMIN.password);
    cy.location('pathname').should('eq', '/admin/bookings');
    cy.contains('a', 'Statistici').click();
    cy.location('pathname').should('eq', '/admin/stats');
    cy.contains('h1, h2, div', 'Statistici').should('be.visible');

    cy.contains('button', 'Ultimele 90 zile')
      .click()
      .should('have.attr', 'aria-pressed', 'true');
    cy.contains('Ocupare pe facilitate').should('be.visible');
    cy.contains('Rezervări pe ora de început').should('be.visible');
    cy.contains('Ocupare totală').should('be.visible');

    cy.intercept('GET', '**/stats/bookings.csv*').as('csv');
    cy.contains('button', 'Descarcă CSV').click();
    cy.wait('@csv').then(({ response }) => {
      expect(response?.statusCode).to.eq(200);
      expect(response?.headers['content-type']).to.contain('text/csv');
    });

    cy.get('input[type="date"]').first().clear().type('2099-01-01');
    cy.contains('Data de sfârșit trebuie să fie după data de început.').should(
      'be.visible',
    );
    cy.contains('button', 'Descarcă CSV').should('be.disabled');
  });

  it('nu este accesibilă studenților', () => {
    cy.login(STUDENT.email, STUDENT.password);
    cy.location('pathname').should('eq', '/facilities');
    cy.visit('/admin/stats');
    cy.location('pathname').should('not.eq', '/admin/stats');
  });
});
