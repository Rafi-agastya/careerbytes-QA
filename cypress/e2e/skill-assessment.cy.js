describe('Modul Skill Assessment - CareerBytes', () => {
  const testUser = {
    email: 'user.test@careerbytes.id',
    password: 'Password123!',
  };

  const mockQuestions = [
    {
      id: 1,
      question: 'Apa fungsi utama RESTful API dalam arsitektur web modern?',
      options: [
        'Menghubungkan client dan server melalui protokol HTTP',
        'Menggantikan database relasional sepenuhnya',
        'Mengompilasi kode CSS menjadi HTML',
        'Menjalankan sistem operasi di browser',
      ],
      skillName: 'API Design',
      difficulty: 'Easy',
    },
    {
      id: 2,
      question: 'Status HTTP manakah yang menandakan resource baru berhasil dibuat?',
      options: ['200 OK', '201 Created', '400 Bad Request', '404 Not Found'],
      skillName: 'HTTP Protocol',
      difficulty: 'Easy',
    },
  ];

  const stubUserAndRole = () => {
    const mockUser = {
      id: 1,
      name: 'User Test',
      email: testUser.email,
      role: 'Backend Developer',
      roleId: 1,
    };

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
        total: 1,
        data: [{ id: 1, name: 'Backend Developer', isPopular: true }],
      },
    }).as('getPopularRoles');

    cy.intercept('GET', '**/api/roles*', {
      statusCode: 200,
      body: {
        success: true,
        total: 1,
        data: [{ id: 1, name: 'Backend Developer' }],
      },
    }).as('searchRoles');

    cy.intercept('GET', '**/api/career-roadmap/default', {
      statusCode: 200,
      body: {
        success: true,
        data: { roleId: 1, roleName: 'Backend Developer' },
      },
    }).as('getDefaultRoadmap');
  };

  const startQuiz = () => {
    stubUserAndRole();

    cy.intercept('GET', '**/api/skill-assessment/result', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          role_applied: 'Backend Developer',
          overall_match: 75,
          level_badge: 'INTERMEDIATE',
          skills_analysis: [],
        },
      },
    }).as('getLatestResult');

    cy.intercept('GET', '**/api/skill-assessment/questions*', {
      statusCode: 200,
      body: {
        success: true,
        role: 'Backend Developer',
        total: mockQuestions.length,
        data: mockQuestions,
      },
    }).as('getAssessmentQuestions');

    cy.visit('/assessment');
    cy.contains('Understand Your Skill Level').should('be.visible');

    cy.contains('button', /^Start$/i, { timeout: 10000 }).should('not.be.disabled');
    cy.contains('button', /^Start$/i).click();

    cy.wait('@getAssessmentQuestions').its('response.statusCode').should('eq', 200);
  };

  beforeEach(() => {
    cy.session([testUser.email, testUser.password], () => {
      stubUserAndRole();

      cy.intercept('POST', '**/api/auth/login', {
        statusCode: 200,
        body: {
          success: true,
          message: 'Login successful',
          token: 'mock-jwt-token-careerbytes',
          data: {
            token: 'mock-jwt-token-careerbytes',
            user: {
              id: 1,
              name: 'User Test',
              email: testUser.email,
              role: 'Backend Developer',
              roleId: 1,
            },
          },
        },
      }).as('loginRequest');

      cy.visit('/login');
      cy.get('input[name="email"], input[type="email"]').clear();
      cy.get('input[name="email"], input[type="email"]').type(testUser.email);
      cy.get('input[name="password"], input[type="password"]').clear();
      cy.get('input[name="password"], input[type="password"]').type(testUser.password);
      cy.get('button[type="submit"]').click();
      cy.wait('@loginRequest');
      cy.url().should('not.include', '/login');
    });
  });

  it('TC-ASSESS-01: Menampilkan halaman awal dan daftar pertanyaan skill assessment', () => {
    startQuiz();

    cy.contains(mockQuestions[0].question).should('be.visible');
    cy.contains(mockQuestions[0].options[0]).should('be.visible');
  });

  it('TC-ASSESS-02: Negative Test - Tombol Next/Finish nonaktif jika opsi jawaban belum dipilih', () => {
    startQuiz();

    cy.contains('button', 'Next').should('be.disabled');

    cy.contains(mockQuestions[0].options[0]).click();
    cy.contains('button', 'Next').should('not.be.disabled');
    cy.contains('button', 'Next').click();

    cy.contains('button', 'Finish').should('be.disabled');
  });

  it('TC-ASSESS-03: Positive Test - Berhasil submit asesmen dan mendapat status 201 Created', () => {
    cy.intercept('POST', '**/api/skill-assessment/submit', {
      statusCode: 201,
      body: {
        success: true,
        message: 'Assessment Complete!',
        data: {
          user_id: 1,
          role_applied: 'Backend Developer',
          overall_match: 90,
          level_badge: 'ADVANCED',
          skills_analysis: [
            { skillName: 'API Design', score: 90 },
            { skillName: 'HTTP Protocol', score: 90 },
          ],
        },
      },
    }).as('submitValidAssessment');

    startQuiz();

    cy.contains(mockQuestions[0].options[0]).click();
    cy.contains('button', 'Next').should('not.be.disabled');
    cy.contains('button', 'Next').click();

    cy.contains(mockQuestions[1].options[1]).click();
    cy.contains('button', 'Finish').should('not.be.disabled');
    cy.contains('button', 'Finish').click();

    cy.wait('@submitValidAssessment').its('response.statusCode').should('eq', 201);
  });
});