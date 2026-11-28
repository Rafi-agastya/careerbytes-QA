describe('Modul Career Roadmap - CareerBytes', () => {
  const mockUser = {
    id: 1,
    name: 'User Test',
    email: 'user.test@careerbytes.id',
    role: 'Backend Developer',
    roleId: 1,
  };

  const mockDefaultRoadmap = {
    id: 1,
    roleId: 1,
    name: 'Backend Developer',
    description: 'Membangun layanan server, API, dan arsitektur database.',
    careerLevel: 'Junior - Senior',
    estimateYears: '1-3 Years',
    levels: [
      {
        id: 101,
        level: 'beginner',
        levelLabel: 'API & Database Fundamentals',
        description: 'Menguasai REST API, SQL, dan autentikasi JWT.',
        skills: ['REST API Design', 'PostgreSQL Basics'],
        order: 1,
        isUnlocked: true,
        isCompleted: false,
      },
    ],
  };

  const mockBackendEngineerRoadmap = {
    id: 2,
    roleId: 2,
    name: 'Backend Engineer',
    description: 'Merancang sistem terdistribusi, microservices, dan skalabilitas tinggi.',
    careerLevel: 'Mid - Senior',
    estimateYears: '2-4 Years',
    levels: [
      {
        id: 201,
        level: 'beginner',
        levelLabel: 'Distributed Systems & Caching',
        description: 'Menguasai Redis, message broker, dan optimasi query.',
        skills: ['Redis & Caching Strategy', 'Message Broker'],
        order: 1,
        isUnlocked: true,
        isCompleted: false,
      },
    ],
  };

  beforeEach(() => {
    cy.login('user.test@careerbytes.id', 'Password123!');

    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        success: true,
        user: mockUser,
        data: mockUser,
      },
    }).as('getMe');

    cy.intercept('GET', '**/api/roles/popular', {
      statusCode: 200,
      body: {
        success: true,
        total: 2,
        data: [
          { id: 1, name: 'Backend Developer', isPopular: true },
          { id: 2, name: 'Backend Engineer', isPopular: true },
        ],
      },
    }).as('getPopularRoles');

    cy.intercept('GET', '**/api/roles*', {
      statusCode: 200,
      body: {
        success: true,
        total: 1,
        data: [{ id: 2, name: 'Backend Engineer' }],
      },
    }).as('searchRoles');

    cy.intercept('GET', '**/api/daily-mission/tasks/*', {
      statusCode: 200,
      body: {
        success: true,
        data: [],
      },
    }).as('getStepTasks');

    cy.intercept('GET', '**/api/career-roadmap/default', {
      statusCode: 200,
      body: {
        success: true,
        data: mockDefaultRoadmap,
      },
    }).as('getDefaultRoadmap');
  });

  it('TC-ROADMAP-01: Memuat halaman Career Roadmap beserta kolom pencarian role', () => {
    cy.visit('/career-roadmap');
    cy.wait('@getDefaultRoadmap');

    cy.contains('Plan Your Career Path').should('be.visible');
    cy.get('input[placeholder="Search for a role"]').should('be.visible');
  });

  it('TC-ROADMAP-02: Memilih role karier (Backend Engineer) menampilkan tahapan skill', () => {
    cy.intercept('GET', '**/api/career-roadmap*', (req) => {
      if (req.url.includes('/default')) return;
      req.reply({
        statusCode: 200,
        body: {
          success: true,
          data: mockBackendEngineerRoadmap,
        },
      });
    }).as('getRoadmap');

    cy.visit('/career-roadmap');
    cy.wait('@getDefaultRoadmap');

    cy.get('input[placeholder="Search for a role"]').should('be.visible');
    cy.get('input[placeholder="Search for a role"]').clear();
    cy.get('input[placeholder="Search for a role"]').type('Backend Engineer{enter}');

    cy.wait('@getRoadmap')
      .its('response.statusCode')
      .should('be.oneOf', [200, 304]);

    cy.get('h1').contains(/Backend Engineer/i).should('be.visible');
    cy.contains('Distributed Systems & Caching').should('be.visible');
  });
});