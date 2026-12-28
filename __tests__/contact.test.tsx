import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'react-toastify';
import Contact from '../src/components/Contact';
import en from '../src/locales/en.json';

jest.mock('next/router', () => ({
  useRouter: () => ({ locale: 'en', locales: ['pt-br', 'en'], asPath: '/', push: jest.fn() }),
}));

jest.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: jest.fn(), inView: true }),
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockFetch = jest.fn();
global.fetch = mockFetch;

const fillAndSubmit = async (name = 'Al', email = 'al@example.com', message = 'A valid message') => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/Your name/), name);
  await user.type(screen.getByLabelText(/Your email/), email);
  await user.type(screen.getByLabelText(/Message/), message);
  await user.click(screen.getByRole('button', { name: en.contact.submit }));
};

describe('Contact Component', () => {
  beforeEach(() => jest.clearAllMocks());

  it('deve mostrar um erro em cada campo inválido, sem chamar a API', async () => {
    render(<Contact />);
    await fillAndSubmit('A', 'invalido', 'curta');

    expect(await screen.findByText(en.validation.nameLength)).toBeInTheDocument();
    expect(screen.getByText(en.validation.emailInvalid)).toBeInTheDocument();
    expect(screen.getByText(en.validation.messageLength)).toBeInTheDocument();
    expect(screen.getByLabelText(/Your name/)).toHaveAttribute('aria-invalid', 'true');
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('deve aceitar nome de 2 letras, enviar e limpar o formulário', async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ message: 'pt' }) });
    render(<Contact />);
    await fillAndSubmit();

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(en.validation.emailSuccess));
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({
      name: 'Al',
      email: 'al@example.com',
      message: 'A valid message',
    });
    expect(screen.getByLabelText(/Your name/)).toHaveValue('');
  });

  it.each([
    ['código conhecido', 500, async () => ({ code: 'SEND_FAILED', error: 'pt' }), en.apiErrors.SEND_FAILED],
    ['código desconhecido', 500, async () => ({}), en.validation.emailError],
    ['limite da API', 429, async () => ({ retryAfter: 12 }), 'Too many attempts. Try again in 12 minutes.'],
    ['limite do firewall, sem JSON', 429, async () => { throw new Error('html'); }, en.apiErrors.RATE_LIMITED],
  ])('deve traduzir o erro: %s', async (_caso, status, json, expected) => {
    mockFetch.mockResolvedValue({ ok: false, status, json });
    render(<Contact />);
    await fillAndSubmit();

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expected));
  });

  it('deve avisar sobre falha de conexão', async () => {
    mockFetch.mockRejectedValue(new Error('offline'));
    render(<Contact />);
    await fillAndSubmit();

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(en.validation.connectionError));
  });
});
