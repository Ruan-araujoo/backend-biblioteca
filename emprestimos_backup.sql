--
-- PostgreSQL database dump
--

\restrict e9vFcf2JJV5viBuH2oiISpFgQ2EmYTXLbRmdcPeRggROtwWTmuJJkodKJOraSDZ

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: emprestimos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.emprestimos (
    id integer NOT NULL,
    "alunoId" integer NOT NULL,
    "turmaSnapshot" text,
    "exemplarId" integer NOT NULL,
    "dataRetirada" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "dataPrevista" timestamp(3) without time zone NOT NULL,
    "dataDevolucao" timestamp(3) without time zone,
    "lembreteAuto" boolean DEFAULT true NOT NULL,
    "observacaoDevolucao" text,
    status text DEFAULT 'ATIVO'::text NOT NULL,
    "criadoEm" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "atualizadoEm" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.emprestimos OWNER TO postgres;

--
-- PostgreSQL database dump complete
--

\unrestrict e9vFcf2JJV5viBuH2oiISpFgQ2EmYTXLbRmdcPeRggROtwWTmuJJkodKJOraSDZ

