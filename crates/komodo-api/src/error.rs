use axum::{Json, http::StatusCode, response::IntoResponse};
use book_domain::DomainError;
use serde::Serialize;

#[derive(Debug)]
pub enum ApiError {
    NotFound(&'static str),
    Conflict { expected: u64, actual: u64 },
    Invalid(DomainError),
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ErrorBody {
    code: &'static str,
    message: String,
}

impl IntoResponse for ApiError {
    fn into_response(self) -> axum::response::Response {
        let (status, body) = match self {
            Self::NotFound(resource) => (
                StatusCode::NOT_FOUND,
                ErrorBody {
                    code: "not_found",
                    message: format!("{resource} was not found"),
                },
            ),
            Self::Conflict { expected, actual } => (
                StatusCode::CONFLICT,
                ErrorBody {
                    code: "version_conflict",
                    message: format!("expected version {expected}, current version is {actual}"),
                },
            ),
            Self::Invalid(error) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                ErrorBody {
                    code: "invalid_command",
                    message: error.to_string(),
                },
            ),
        };
        (status, Json(body)).into_response()
    }
}
impl From<DomainError> for ApiError {
    fn from(value: DomainError) -> Self {
        Self::Invalid(value)
    }
}
