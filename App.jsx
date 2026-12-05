import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [veiculo, setVeiculo] = useState({
    placa: '',
    marca: '',
    modelo: '',
    ano: '',
    cor: '',
    renavam: '',
    chassi: '',
    quilometragem: ''
  })

  const [erros, setErros] = useState({})
  const [formularioValido, setFormularioValido] = useState(false)
  const [requisicao, setRequisicao] = useState(null)

  // Validação dos campos
  function validarCampo(nome, valor) {
    switch (nome) {
      case 'placa':
        return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(
          valor.replace('-', '').toUpperCase()
        )
          ? ''
          : 'Informe uma placa válida (ABC1D23).'

      case 'marca':
      case 'modelo':
      case 'cor':
        return valor.trim().length >= 2
          ? ''
          : 'Informe pelo menos 2 caracteres.'

      case 'ano':
        return Number(valor) >= 1900 &&
          Number(valor) <= new Date().getFullYear() + 1
          ? ''
          : 'Informe um ano válido.'

      case 'renavam':
        return /^\d{11}$/.test(valor)
          ? ''
          : 'O RENAVAM deve ter 11 números.'

      case 'chassi':
        return /^[A-HJ-NPR-Z0-9]{17}$/i.test(valor)
          ? ''
          : 'O chassi deve ter 17 caracteres válidos.'

      case 'quilometragem':
        return valor !== '' && Number(valor) >= 0
          ? ''
          : 'Informe uma quilometragem válida.'

      default:
        return ''
    }
  }

  // Atualiza e valida os dados durante a digitação
  function handleChange(event) {
    const { name, value } = event.target

    const novoValor = name === 'placa'
      ? value.toUpperCase()
      : value

    setVeiculo(anterior => ({
      ...anterior,
      [name]: novoValor
    }))

    setErros(anterior => ({
      ...anterior,
      [name]: validarCampo(name, novoValor)
    }))

    setRequisicao(null)
  }

  // useEffect monitora a validade do formulário
  useEffect(() => {
    const todosPreenchidos = Object.values(veiculo)
      .every(valor => valor.trim() !== '')

    const todosValidos = Object.entries(veiculo)
      .every(([campo, valor]) =>
        validarCampo(campo, valor) === ''
      )

    setFormularioValido(todosPreenchidos && todosValidos)
  }, [veiculo])

  // Monta a requisição POST
  function handleSubmit(event) {
    event.preventDefault()

    if (!formularioValido) return

    const dados = {
      ...veiculo,
      placa: veiculo.placa.trim().toUpperCase(),
      marca: veiculo.marca.trim(),
      modelo: veiculo.modelo.trim(),
      cor: veiculo.cor.trim(),
      ano: Number(veiculo.ano),
      renavam: veiculo.renavam.trim(),
      chassi: veiculo.chassi.trim().toUpperCase(),
      quilometragem: Number(veiculo.quilometragem)
    }

    setRequisicao({
      metodo: 'POST',
      endpoint: '/api/veiculos',
      headers: {
        'Content-Type': 'application/json'
      },
      body: dados
    })
  }

  // Limpa o formulário
  function limparFormulario() {
    setVeiculo({
      placa: '',
      marca: '',
      modelo: '',
      ano: '',
      cor: '',
      renavam: '',
      chassi: '',
      quilometragem: ''
    })

    setErros({})
    setRequisicao(null)
  }

  const campos = [
    { nome: 'placa', titulo: 'Placa', exemplo: 'ABC1D23' },
    { nome: 'marca', titulo: 'Marca', exemplo: 'Toyota' },
    { nome: 'modelo', titulo: 'Modelo', exemplo: 'Corolla' },
    { nome: 'ano', titulo: 'Ano', exemplo: '2024', tipo: 'number' },
    { nome: 'cor', titulo: 'Cor', exemplo: 'Prata' },
    { nome: 'renavam', titulo: 'RENAVAM', exemplo: '11 dígitos' },
    { nome: 'chassi', titulo: 'Chassi', exemplo: '17 caracteres' },
    {
      nome: 'quilometragem',
      titulo: 'Quilometragem',
      exemplo: '35000',
      tipo: 'number'
    }
  ]

  return (
    <main className="container">

      <header className="header">
        <div className="logo">SN</div>

        <div>
          <h1>Sistema Norteado WBIII</h1>
          <p>Gerenciamento de veículos</p>
        </div>
      </header>

      <section className="card">
        <h2>Cadastro de Veículos</h2>

        <p>
          Preencha os dados para cadastrar um novo veículo.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="fields">

            {campos.map(campo => (
              <div className="field" key={campo.nome}>

                <label htmlFor={campo.nome}>
                  {campo.titulo} *
                </label>

                <input
                  id={campo.nome}
                  name={campo.nome}
                  type={campo.tipo || 'text'}
                  placeholder={campo.exemplo}
                  value={veiculo[campo.nome]}
                  onChange={handleChange}
                  className={
                    erros[campo.nome] ? 'invalid' : ''
                  }
                  min={campo.nome === 'ano' ? 1900 : 0}
                />

                {erros[campo.nome] && (
                  <small className="error">
                    {erros[campo.nome]}
                  </small>
                )}

                {!erros[campo.nome] && veiculo[campo.nome] && (
                  <small className="success">
                    ✓ Campo válido
                  </small>
                )}

              </div>
            ))}

          </div>

          <div className="status">
            {formularioValido
              ? '✓ Todos os campos estão válidos!'
              : 'Preencha todos os campos corretamente.'}
          </div>

          <div className="actions">

            <button
              type="button"
              className="secondary"
              onClick={limparFormulario}
            >
              Limpar
            </button>

            <button
              type="submit"
              className="primary"
              disabled={!formularioValido}
            >
              Salvar veículo
            </button>

          </div>
        </form>
      </section>

      <section className="card">
        <h2>Requisição REST</h2>

        <p>
          Prévia da requisição que seria enviada ao servidor.
        </p>

        <div className="request-info">
          <strong>POST</strong>
          <code>/api/veiculos</code>
        </div>

        <pre>
          {JSON.stringify(
            requisicao || {
              metodo: 'POST',
              endpoint: '/api/veiculos',
              body: formularioValido
                ? {
                    ...veiculo,
                    placa: veiculo.placa.trim().toUpperCase(),
                    marca: veiculo.marca.trim(),
                    modelo: veiculo.modelo.trim(),
                    ano: Number(veiculo.ano),
                    cor: veiculo.cor.trim(),
                    renavam: veiculo.renavam.trim(),
                    chassi: veiculo.chassi.trim().toUpperCase(),
                    quilometragem: Number(veiculo.quilometragem)
                  }
                : 'Aguardando preenchimento válido'
            },
            null,
            2
          )}
        </pre>

        {requisicao && (
          <p className="success-message">
            ✓ Requisição POST montada com sucesso!
            Nenhuma chamada ao servidor foi realizada.
          </p>
        )}

      </section>

      <footer>
        Sistema Norteado WBIII - Desenvolvido com React
      </footer>

    </main>
  )
}

export default App
