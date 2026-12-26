import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App, SAVED_KEY } from "./App";
import { RAW_EMPTY_SCHEME, RAW_ID, RAW_SCHEME } from "./test/fixtures";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function mockApi(scheme: unknown = RAW_SCHEME) {
  return vi.fn().mockImplementation((input: string) => {
    const url = String(input);
    if (url.includes("/scheme")) return Promise.resolve(jsonResponse(scheme));
    if (url.includes("/id")) return Promise.resolve(jsonResponse(RAW_ID));
    return Promise.resolve(jsonResponse({}, 404));
  });
}

async function renderLoaded() {
  render(<App />);
  await screen.findByRole("article", { name: "Cor 1: Purple Heart" });
}

describe("App Color Studio", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", mockApi());
  });

  it("mostra carregamento e depois a paleta gerada", async () => {
    render(<App />);
    expect(screen.getByRole("status", { name: "Gerando paleta" })).toBeInTheDocument();
    expect(await screen.findByRole("article", { name: "Cor 1: Purple Heart" })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByText(/Cor base: Purple Heart/)).toBeInTheDocument();
  });

  it("gera nova paleta ao informar outro HEX", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    const input = screen.getByLabelText("Código HEX da cor base");
    await user.clear(input);
    await user.type(input, "#e63946");
    await user.click(screen.getByRole("button", { name: "Gerar paleta" }));
    await waitFor(() => {
      const urls = vi.mocked(fetch).mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("/scheme?hex=E63946"))).toBe(true);
    });
  });

  it("valida HEX inválido sem chamar a API", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    const before = vi.mocked(fetch).mock.calls.length;
    const input = screen.getByLabelText("Código HEX da cor base");
    await user.clear(input);
    await user.type(input, "zzz");
    await user.click(screen.getByRole("button", { name: "Gerar paleta" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Informe um HEX válido");
    expect(vi.mocked(fetch).mock.calls.length).toBe(before);
  });

  it("troca a harmonia e consulta o modo correspondente", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Harmonia"), "triad");
    await waitFor(() => {
      const urls = vi.mocked(fetch).mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("mode=triad"))).toBe(true);
    });
    expect(await screen.findByRole("heading", { name: "Paleta tríade" })).toBeInTheDocument();
  });

  it("altera a quantidade de cores", async () => {
    await renderLoaded();
    const range = screen.getByLabelText("Quantidade de cores");
    expect(range).toHaveValue("6");
  });

  it("mostra contraste WCAG de cada cor contra branco e preto", async () => {
    await renderLoaded();
    const first = screen.getByRole("article", { name: "Cor 1: Purple Heart" });
    expect(within(first).getByText("Branco")).toBeInTheDocument();
    expect(within(first).getByText("Preto")).toBeInTheDocument();
    expect(within(first).getByText("RGB")).toBeInTheDocument();
  });

  it("copia o HEX de uma cor", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Copiar #6D28D9" }));
    expect(writeText).toHaveBeenCalledWith("#6D28D9");
    expect(await screen.findByText("Copiado!")).toBeInTheDocument();
  });

  it("exporta em CSS, Tailwind e SCSS", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    expect(screen.getByLabelText("Código CSS")).toHaveTextContent("--cor-1: #6D28D9;");
    await user.click(screen.getByRole("button", { name: "Tailwind" }));
    expect(screen.getByLabelText("Código TAILWIND")).toHaveTextContent("'analoga'");
    await user.click(screen.getByRole("button", { name: "SCSS" }));
    expect(screen.getByLabelText("Código SCSS")).toHaveTextContent("$cor-1: #6D28D9;");
  });

  it("verifica contraste entre cores escolhidas", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Cor do texto da paleta"), "000000");
    await user.selectOptions(screen.getByLabelText("Cor de fundo da paleta"), "FFFFFF");
    const checker = screen.getByRole("heading", { name: "Verificador de contraste WCAG" }).closest("section")!;
    expect(within(checker).getByText("21,00:1")).toBeInTheDocument();
    expect(within(checker).getAllByText("AAA").length).toBeGreaterThan(0);
  });

  it("salva, carrega e remove paletas no localStorage", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    expect(screen.getByRole("heading", { name: "Nenhuma paleta salva" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Nome da paleta"), "Roxo real");
    await user.click(screen.getByRole("button", { name: /Salvar paleta/ }));
    expect(screen.getByRole("button", { name: "Carregar paleta Roxo real" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]")).toHaveLength(1);

    await user.selectOptions(screen.getByLabelText("Harmonia"), "monochrome");
    await user.click(screen.getByRole("button", { name: "Carregar paleta Roxo real" }));
    expect(screen.getByLabelText("Harmonia")).toHaveValue("analogic");

    await user.click(screen.getByRole("button", { name: "Remover paleta Roxo real" }));
    expect(screen.getByRole("heading", { name: "Nenhuma paleta salva" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]")).toHaveLength(0);
  });

  it("mostra erro e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 503)));
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("erro 503");
    vi.stubGlobal("fetch", mockApi());
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByRole("article", { name: "Cor 1: Purple Heart" })).toBeInTheDocument();
  });

  it("mostra estado vazio quando a API não retorna cores", async () => {
    vi.stubGlobal("fetch", mockApi(RAW_EMPTY_SCHEME));
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Paleta vazia" })).toBeInTheDocument();
  });

  it("gera uma cor aleatória", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    const before = vi.mocked(fetch).mock.calls.length;
    await user.click(screen.getByRole("button", { name: /Aleatória/ }));
    await waitFor(() => expect(vi.mocked(fetch).mock.calls.length).toBeGreaterThan(before));
  });
});
