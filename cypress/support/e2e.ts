/** Test accounts from Sport-USV_backend/init/02-seed.sql. */
export const ADMIN = { email: 'admin.sport@usv.ro', password: 'Parola123!' };
export const STUDENT = {
  email: 'ana.popescu@student.usv.ro',
  password: 'Parola123!',
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Logs in through the login form, starting from a clean session. */
      login(email: string, password: string): Chainable<void>;
      /** Yields the form input whose MUI label contains `label`. */
      fieldByLabel(label: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add('login', (email: string, password: string) => {
  cy.clearAllCookies();
  cy.clearAllLocalStorage();
  cy.clearAllSessionStorage();
  cy.visit('/login');
  cy.get('#login-email').type(email);
  cy.get('#login-password').type(password, { log: false });
  cy.contains('button', 'Intră în cont').click();
});

Cypress.Commands.add('fieldByLabel', (label: string) => {
  cy.contains('label', label)
    .invoke('attr', 'for')
    .then((id) => cy.get(`[id="${id}"]`));
});
